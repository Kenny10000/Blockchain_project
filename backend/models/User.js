const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, required: true, enum: ["Client", "Freelancer"] },
  // Additional fields for freelancers
  skills: [{ type: String }],
  bio: { type: String, trim: true },
  experience: { type: String, trim: true },
  hourlyRate: { type: Number },
  portfolio: [{ type: String }], // URLs to portfolio items
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalJobs: { type: Number, default: 0 },
  completedJobs: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model("User", UserSchema);
