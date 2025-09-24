const mongoose = require('mongoose');

const tempUserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, index: true },
  password: { type: String, required: true }, // already hashed
  role: { type: String, required: true },
  otp: { type: Number, required: true },
  otpExpires: { type: Date, required: true },
  attempts: { type: Number, default: 0 } // optional brute-force protection
});

// TTL index: MongoDB will remove document when otpExpires < now
tempUserSchema.index({ otpExpires: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('TempUser', tempUserSchema);
