const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Otp = require("../models/Otp");
const User = require("../models/User");
const { ok, fail } = require("../utils/response");
const { makeToken, isValidMobile, checkProfile } = require("../utils/helpers");

const OTP_VALID_MINUTES = 5;
const MAX_RESEND = 4;
const MAX_WRONG_TRIES = 5;
const WAIT_SECONDS = 30;

// Step 1: customer enters mobile number and we send an OTP
exports.sendOtp = async (req, res) => {
  const { mobile } = req.body;
  if (!mobile) return fail(res, 400, "please enter the mobile number to continue");
  if (!isValidMobile(mobile)) return fail(res, 400, "Mobile number you entered is invalid");

  const otpDoc = await Otp.findOne({ mobile });
  const now = Date.now();
  const stillValid = otpDoc && otpDoc.expiresAt.getTime() > now;

  if (stillValid && otpDoc.resendCount >= MAX_RESEND) {
    return fail(res, 429, "Resend limit reached. Please try again after the OTP expires");
  }
  if (stillValid && now - otpDoc.lastSentAt.getTime() < WAIT_SECONDS * 1000) {
    return fail(res, 429, "Please wait 30 seconds before asking for another OTP");
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const data = otpDoc || new Otp({ mobile });
  data.otpHash = await bcrypt.hash(otp, 8);
  data.expiresAt = new Date(now + OTP_VALID_MINUTES * 60 * 1000);
  data.attempts = 0;
  data.resendCount = stillValid ? otpDoc.resendCount + 1 : 0;
  data.lastSentAt = new Date(now);
  await data.save();

  // Real SMS (SMSMantra) is not connected. The OTP is printed in the server terminal.
  console.log("[DEMO OTP] " + mobile + " -> " + otp);

  const result = { expiresInSeconds: OTP_VALID_MINUTES * 60 };
  if (process.env.SHOW_DEMO_OTP === "true") result.demoOtp = otp; // only for demo mode
  ok(res, result, "OTP sent to your mobile number");
};

// Step 2: customer enters the OTP
exports.verifyOtp = async (req, res) => {
  const { mobile, otp } = req.body;
  if (!isValidMobile(mobile)) return fail(res, 400, "Mobile number you entered is invalid");
  if (!otp) return fail(res, 400, "please enter the otp");
  if (!/^\d{6}$/.test(String(otp))) return fail(res, 400, "Otp you entered is invalid");

  const otpDoc = await Otp.findOne({ mobile });
  if (!otpDoc || otpDoc.expiresAt.getTime() < Date.now()) {
    return fail(res, 400, "Otp expired. Please request a new one");
  }
  if (otpDoc.attempts >= MAX_WRONG_TRIES) {
    return fail(res, 429, "Too many wrong attempts. Please request a new OTP");
  }

  const correct = await bcrypt.compare(String(otp), otpDoc.otpHash);
  if (!correct) {
    otpDoc.attempts += 1;
    await otpDoc.save();
    return fail(res, 400, "Otp you entered is invalid");
  }
  await Otp.deleteOne({ _id: otpDoc._id });

  const user = await User.findOne({ mobile });
  if (user) {
    if (user.status !== "active") return fail(res, 403, "Your account is suspended");
    return ok(res, { isNewUser: false, token: makeToken(user._id), user }, "You have completed phone authentication successfully");
  }

  // New number: give a short ticket that proves this number was verified
  const signupToken = jwt.sign({ mobile, purpose: "signup" }, process.env.JWT_SECRET, { expiresIn: "15m" });
  ok(res, { isNewUser: true, signupToken }, "You have completed phone authentication successfully");
};

// Step 3 (new users only): name, age, gender
exports.register = async (req, res) => {
  const { signupToken, name, age, gender, termsAccepted } = req.body;

  let mobile;
  try {
    const decoded = jwt.verify(signupToken || "", process.env.JWT_SECRET);
    if (decoded.purpose !== "signup") throw new Error("wrong token");
    mobile = decoded.mobile;
  } catch (error) {
    return fail(res, 401, "Please verify your mobile number first");
  }

  const problem = checkProfile({ name, age, gender });
  if (problem) return fail(res, 400, problem);
  if (termsAccepted !== true) return fail(res, 400, "You must accept the Terms of Use and Privacy Policy");
  if (await User.findOne({ mobile })) return fail(res, 409, "This mobile number is already registered");

  const user = await User.create({ name: name.trim(), age: Number(age), gender, mobile, isVerified: true });
  ok(res, { token: makeToken(user._id), user }, "You have successfully registered in to the app", 201);
};

exports.me = (req, res) => ok(res, { user: req.user });
