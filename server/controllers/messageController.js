const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Message = require("../models/Message");
const Stylist = require("../models/Stylist");
const Salon = require("../models/Salon");
const { ok, fail } = require("../utils/response");
const { notify } = require("../utils/helpers");

// Only the customer of the booking, or the stylist/owner/admin of it, can chat
async function findChatBooking(req, res) {
  if (!mongoose.isValidObjectId(req.params.appointmentId)) {
    fail(res, 404, "Booking not found");
    return null;
  }
  const booking = await Appointment.findById(req.params.appointmentId);
  if (!booking) {
    fail(res, 404, "Booking not found");
    return null;
  }
  const user = req.user;
  let allowed = String(booking.customer) === String(user._id) || user.role === "admin";
  if (!allowed && user.role === "stylist") {
    const stylist = await Stylist.findOne({ user: user._id });
    allowed = !!stylist && String(stylist._id) === String(booking.stylist);
  }
  if (!allowed && user.role === "owner") {
    allowed = !!(await Salon.findOne({ _id: booking.salon, owner: user._id }));
  }
  if (!allowed) {
    fail(res, 403, "You do not have permission to open this chat");
    return null;
  }
  return booking;
}

exports.getMessages = async (req, res) => {
  const booking = await findChatBooking(req, res);
  if (!booking) return;
  const messages = await Message.find({ appointment: booking._id }).sort({ createdAt: 1 }).limit(200).populate("sender", "name role");
  ok(res, messages);
};

exports.sendMessage = async (req, res) => {
  const booking = await findChatBooking(req, res);
  if (!booking) return;
  const text = (req.body.text || "").trim();
  if (!text) return fail(res, 400, "Please write a message");
  if (text.length > 500) return fail(res, 400, "Message can have up to 500 characters");

  const message = await Message.create({ appointment: booking._id, sender: req.user._id, text });

  // Tell the other side (the customer, or the stylist)
  let otherUser = booking.customer;
  if (String(booking.customer) === String(req.user._id)) {
    const stylist = await Stylist.findById(booking.stylist);
    otherUser = stylist.user;
  }
  await notify(otherUser, "New message", req.user.name + ": " + text.slice(0, 60));
  ok(res, message, "Message sent", 201);
};
