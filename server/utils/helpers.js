const jwt = require("jsonwebtoken");
const Notification = require("../models/Notification");

// Login token (valid for 7 days)
function makeToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Our salons work in Indian time, so we always calculate time as IST (UTC + 5:30)
function getIndiaNow() {
  const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return {
    date: now.toISOString().slice(0, 10), // like 2026-12-21
    minutes: now.getUTCHours() * 60 + now.getUTCMinutes(),
  };
}

// "10:30" -> 630
function toMinutes(time) {
  const parts = String(time).split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

// 630 -> "10:30"
function formatTime(minutes) {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return h + ":" + m;
}

function isValidMobile(mobile) {
  return /^[6-9]\d{9}$/.test(String(mobile));
}

function isValidDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date))) return false;
  return !isNaN(new Date(date).getTime());
}

// Returns an error message, or "" if everything is fine
function checkProfile({ name, age, gender }) {
  if (!name || !age || !gender) return "please fill name, age, gender";
  if (!/^[A-Za-z ]{3,40}$/.test(String(name).trim())) return "Name should have 3 to 40 letters only";
  const ageNumber = Number(age);
  if (!Number.isInteger(ageNumber) || ageNumber < 1 || ageNumber > 120) return "Age you entered is invalid";
  if (!["Male", "Female", "Other"].includes(gender)) return "please select a valid gender";
  return "";
}

// Saves a notification for a user. It never stops the main work if it fails.
async function notify(userId, title, message) {
  try {
    await Notification.create({ user: userId, title, message });
  } catch (error) {
    console.log("Notification failed:", error.message);
  }
}

module.exports = { makeToken, getIndiaNow, toMinutes, formatTime, isValidMobile, isValidDate, checkProfile, notify };
