const mongoose = require("mongoose");

const otpSchema = new mongoose.Schema({
  mobile: { type: String, required: true, unique: true },
  otpHash: { type: String, required: true }, // we never store the real OTP
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  resendCount: { type: Number, default: 0 },
  lastSentAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Otp", otpSchema);
