const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');

const User = require('../models/User');
const TempUser = require('../models/TempUser');

// OTP rate limiter
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 6,
  message: { message: 'Too many OTP requests, try again later.' }
});

// Nodemailer transporter (Gmail)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Utility: generate OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000);
}

/**
 * SEND OTP (Signup step 1)
 */
router.post('/send-otp', otpLimiter, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role)
      return res.status(400).json({ message: 'Please fill all fields.' });

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'Email already registered.' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 5 * 60 * 1000);

    await TempUser.findOneAndUpdate(
      { email },
      { name, email, password: hashedPassword, role, otp, otpExpires, attempts: 0 },
      { upsert: true, new: true }
    );

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your verification code',
      text: `Your verification code is ${otp}. It expires in 5 minutes.`
    });

    return res.status(200).json({ message: 'OTP sent to email.' });
  } catch (err) {
    console.error('send-otp error', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

/**
 * RESEND OTP
 */
router.post('/resend-otp', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email required.' });

    const tempUser = await TempUser.findOne({ email });
    if (!tempUser) return res.status(400).json({ message: 'No pending signup for this email.' });

    const otp = generateOTP();
    tempUser.otp = otp;
    tempUser.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
    tempUser.attempts = 0;
    await tempUser.save();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: 'Your new OTP code',
      text: `Your verification code is ${otp}. It expires in 5 minutes.`
    });

    return res.status(200).json({ message: 'New OTP sent.' });
  } catch (err) {
    console.error('resend-otp error', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

/**
 * VERIFY OTP (Signup step 2)
 */
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP required.' });

    const tempUser = await TempUser.findOne({ email });
    if (!tempUser) return res.status(400).json({ message: 'OTP expired or not found.' });

    if (tempUser.attempts >= 5) {
      await TempUser.deleteOne({ email });
      return res.status(429).json({ message: 'Too many attempts. Please restart signup.' });
    }

    if (tempUser.otpExpires < Date.now()) {
      await TempUser.deleteOne({ email });
      return res.status(400).json({ message: 'OTP expired. Please request a new one.' });
    }

    if (parseInt(otp) !== tempUser.otp) {
      tempUser.attempts += 1;
      await tempUser.save();
      return res.status(400).json({ message: 'Invalid OTP.' });
    }

    const alreadyUser = await User.findOne({ email });
    if (alreadyUser) {
      await TempUser.deleteOne({ email });
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const newUser = new User({
      name: tempUser.name,
      email: tempUser.email,
      password: tempUser.password,
      role: tempUser.role
    });
    await newUser.save();
    await TempUser.deleteOne({ email });

    return res.status(201).json({
      message: 'Account verified and created successfully.',
      _id: newUser._id,
      role: newUser.role,
      name: newUser.name,
      email: newUser.email
    });
  } catch (err) {
    console.error('verify-otp error', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

/**
 * LOGIN (New route)
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password are required.' });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: 'Invalid credentials.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: 'Invalid credentials.' });

    return res.status(200).json({
      message: 'Login successful',
      _id: user._id,
      role: user.role,
      name: user.name,
      email: user.email
    });
  } catch (err) {
    console.error('login error', err);
    return res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
