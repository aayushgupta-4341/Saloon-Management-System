const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Stylist = require("../models/Stylist");
const Service = require("../models/Service");
const Salon = require("../models/Salon");
const Review = require("../models/Review");
const { ok, fail } = require("../utils/response");
const { getIndiaNow, toMinutes, formatTime, isValidDate, notify } = require("../utils/helpers");

const MIN_NOTICE_MINUTES = 30; // assumption: book at least 30 minutes ahead
const FIRST_SERVICE_PERCENT = 30; // the "30% off on 1st service" banner

// What we load together with a booking so the screens can show names
const populateList = [
  { path: "stylist", select: "user", populate: { path: "user", select: "name photo" } },
  { path: "customer", select: "name mobile photo" },
  { path: "salon", select: "name phone address city gallery salonType" },
  { path: "branch", select: "name area city address phone latitude longitude" },
];

// Checks date and time. Returns an error message or "" when all is fine.
function checkBookingTime(date, startMinutes, duration, branch, stylist) {
  if (!isValidDate(date) || isNaN(startMinutes)) return "please enter the valid Date and Time";
  if (startMinutes % 15 !== 0) return "Appointments start at 15 minute marks, like 9:00 or 9:15";

  const now = getIndiaNow();
  if (date < now.date || (date === now.date && startMinutes < now.minutes + MIN_NOTICE_MINUTES)) {
    return "Please choose a time at least 30 minutes from now";
  }
  if (stylist.offDays.includes(date)) return "The stylist is not available on this day";

  const open = toMinutes(branch.openingTime);
  const close = toMinutes(branch.closingTime);
  if (startMinutes < open || startMinutes + duration > close) {
    return "The salon is open from " + branch.openingTime + " to " + branch.closingTime + ". This booking does not fit";
  }
  return "";
}

// True when no accepted booking of this stylist overlaps with the given time
async function isStylistFree(stylistId, date, start, end, ignoreId) {
  const filter = { stylist: stylistId, date, status: { $in: ["ACCEPTED", "CONFIRMED"] } };
  const bookings = await Appointment.find(filter);
  return !bookings.some((b) => String(b._id) !== String(ignoreId) && b.startMinutes < end && b.endMinutes > start);
}

// Can this staff user (stylist, owner, admin) manage this booking?
async function canManage(user, booking) {
  if (user.role === "admin") return true;
  if (user.role === "stylist") {
    const stylist = await Stylist.findOne({ user: user._id });
    return !!stylist && String(stylist._id) === String(booking.stylist);
  }
  if (user.role === "owner") {
    return !!(await Salon.findOne({ _id: booking.salon, owner: user._id }));
  }
  return false;
}

async function getStylistUserId(stylistId) {
  const stylist = await Stylist.findById(stylistId);
  return stylist ? stylist.user : null;
}

// Loads a booking and checks who is asking and what status it has.
// who = "customer" or "staff". On a problem it sends the error and returns null.
async function loadBooking(req, res, who, allowedStatuses) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    fail(res, 404, "Booking not found");
    return null;
  }
  const booking = await Appointment.findById(req.params.id);
  if (!booking) {
    fail(res, 404, "Booking not found");
    return null;
  }
  const allowed = who === "customer" ? String(booking.customer) === String(req.user._id) : await canManage(req.user, booking);
  if (!allowed) {
    fail(res, 403, "You do not have permission to do this");
    return null;
  }
  if (!allowedStatuses.includes(booking.status)) {
    fail(res, 409, "This booking is already " + booking.status.toLowerCase().replace("_", " "));
    return null;
  }
  return booking;
}

// The offer is for customers who have no booking yet (rejected and cancelled ones do not count)
async function isEligibleForFirstOffer(userId) {
  const count = await Appointment.countDocuments({ customer: userId, status: { $nin: ["REJECTED", "CANCELLED"] } });
  return count === 0;
}

exports.getFirstServiceOffer = async (req, res) => {
  ok(res, { eligible: await isEligibleForFirstOffer(req.user._id), percent: FIRST_SERVICE_PERCENT });
};

// ---------- customer sends a booking request ----------
exports.createBooking = async (req, res) => {
  const { stylistId, serviceIds, date, time } = req.body;
  if (!date || !time) return fail(res, 400, "please enter the Date and Time to confirm");
  if (!mongoose.isValidObjectId(stylistId)) return fail(res, 400, "Please select a stylist");
  if (!Array.isArray(serviceIds) || serviceIds.length === 0) return fail(res, 400, "Please select at least one service");

  const stylist = await Stylist.findById(stylistId).populate("salon").populate("branch");
  if (!stylist || stylist.status !== "active" || stylist.salon.status !== "approved" || stylist.branch.status !== "active") {
    return fail(res, 404, "Stylist not found");
  }

  const uniqueIds = [...new Set(serviceIds.map(String))];
  const services = await Service.find({ _id: { $in: uniqueIds.filter((id) => mongoose.isValidObjectId(id)) }, stylist: stylist._id, status: "active" });
  if (services.length !== uniqueIds.length) return fail(res, 400, "One or more selected services are not available");

  const duration = services.reduce((sum, s) => sum + s.duration, 0);
  const subtotal = services.reduce((sum, s) => sum + s.price, 0);
  const discount = (await isEligibleForFirstOffer(req.user._id)) ? Math.round((subtotal * FIRST_SERVICE_PERCENT) / 100) : 0;
  const total = subtotal - discount;
  const start = toMinutes(time);
  const end = start + duration;

  const problem = checkBookingTime(date, start, duration, stylist.branch, stylist);
  if (problem) return fail(res, 400, problem);
  if (!(await isStylistFree(stylist._id, date, start, end))) {
    return fail(res, 409, "This time is already booked. Please choose another time");
  }

  const booking = await Appointment.create({
    customer: req.user._id,
    salon: stylist.salon._id,
    branch: stylist.branch._id,
    stylist: stylist._id,
    services: services.map((s) => ({ service: s._id, name: s.name, price: s.price, duration: s.duration })),
    date,
    startMinutes: start,
    endMinutes: end,
    totalAmount: total,
    discountAmount: discount,
    remainingAmount: total,
  });

  await notify(stylist.user, "New booking request", req.user.name + " sent you a booking request for " + date + " at " + time + ".");
  ok(res, booking, "You have successfully sent a request to Stylist.", 201);
};

// ---------- list and details ----------
exports.getBookings = async (req, res) => {
  let filter = {};
  if (req.user.role === "customer") {
    filter = { customer: req.user._id };
  } else if (req.user.role === "stylist") {
    const stylist = await Stylist.findOne({ user: req.user._id });
    if (!stylist) return ok(res, []);
    filter = { stylist: stylist._id };
  } else if (req.user.role === "owner") {
    const salons = await Salon.find({ owner: req.user._id });
    filter = { salon: { $in: salons.map((s) => s._id) } };
  }

  const bookings = await Appointment.find(filter).populate(populateList);
  const reviews = await Review.find({ appointment: { $in: bookings.map((b) => b._id) } }).select("appointment");
  const reviewedIds = reviews.map((r) => String(r.appointment));

  const result = bookings.map((b) => ({ ...b.toObject(), reviewed: reviewedIds.includes(String(b._id)) }));
  result.sort((a, b) => (a.date + String(a.startMinutes).padStart(4, "0")).localeCompare(b.date + String(b.startMinutes).padStart(4, "0")));
  ok(res, result);
};

exports.getBooking = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Booking not found");
  const booking = await Appointment.findById(req.params.id).populate(populateList);
  if (!booking) return fail(res, 404, "Booking not found");

  const isOwnerOfBooking = req.user.role === "customer" && String(booking.customer._id) === String(req.user._id);
  if (!isOwnerOfBooking && !(await canManage(req.user, booking))) {
    return fail(res, 403, "You do not have permission to view this booking");
  }
  const reviewed = !!(await Review.findOne({ appointment: booking._id }));
  const advanceDue = Math.round(booking.totalAmount * 0.3); // assumption: advance is 30%
  ok(res, { ...booking.toObject(), reviewed, advanceDue });
};

// ---------- stylist / owner actions ----------
exports.acceptBooking = async (req, res) => {
  const booking = await loadBooking(req, res, "staff", ["REQUESTED"]);
  if (!booking) return;
  if (!(await isStylistFree(booking.stylist, booking.date, booking.startMinutes, booking.endMinutes, booking._id))) {
    return fail(res, 409, "This time slot is no longer available");
  }
  booking.status = "ACCEPTED";
  await booking.save();
  await notify(booking.customer, "Booking accepted", "Your booking was accepted. Please pay to confirm it.");
  ok(res, booking, "Booking accepted");
};

exports.rejectBooking = async (req, res) => {
  const booking = await loadBooking(req, res, "staff", ["REQUESTED"]);
  if (!booking) return;
  booking.status = "REJECTED";
  await booking.save();
  await notify(booking.customer, "Booking rejected", "Sorry, the stylist could not take this booking.");
  ok(res, booking, "Booking rejected");
};

exports.proposeNewTime = async (req, res) => {
  const booking = await loadBooking(req, res, "staff", ["REQUESTED"]);
  if (!booking) return;

  const { date, time } = req.body;
  if (!date || !time) return fail(res, 400, "please enter the Date and Time to confirm");
  const stylist = await Stylist.findById(booking.stylist).populate("branch");
  const start = toMinutes(time);
  const duration = booking.endMinutes - booking.startMinutes;

  const problem = checkBookingTime(date, start, duration, stylist.branch, stylist);
  if (problem) return fail(res, 400, problem);

  booking.proposedDate = date;
  booking.proposedStartMinutes = start;
  booking.status = "RESCHEDULE_PROPOSED";
  await booking.save();
  await notify(booking.customer, "New time proposed", "The stylist proposed " + date + " at " + time + ". Please confirm or decline it.");
  ok(res, booking, "New time sent to the customer");
};

exports.completeBooking = async (req, res) => {
  const booking = await loadBooking(req, res, "staff", ["CONFIRMED"]); // CONFIRMED means payment is done
  if (!booking) return;
  booking.status = "COMPLETED";
  await booking.save();
  await notify(booking.customer, "Service completed", "Your service is completed. Please rate your stylist.");
  ok(res, booking, "Booking marked as completed");
};

// ---------- customer actions ----------
exports.confirmNewTime = async (req, res) => {
  const booking = await loadBooking(req, res, "customer", ["RESCHEDULE_PROPOSED"]);
  if (!booking) return;

  const duration = booking.endMinutes - booking.startMinutes;
  const now = getIndiaNow();
  if (booking.proposedDate < now.date || (booking.proposedDate === now.date && booking.proposedStartMinutes <= now.minutes)) {
    return fail(res, 409, "This proposed time has already passed");
  }
  const end = booking.proposedStartMinutes + duration;
  if (!(await isStylistFree(booking.stylist, booking.proposedDate, booking.proposedStartMinutes, end, booking._id))) {
    return fail(res, 409, "This time slot is no longer available");
  }

  booking.date = booking.proposedDate;
  booking.startMinutes = booking.proposedStartMinutes;
  booking.endMinutes = end;
  booking.proposedDate = undefined;
  booking.proposedStartMinutes = undefined;
  booking.status = "ACCEPTED";
  await booking.save();

  const stylistUser = await getStylistUserId(booking.stylist);
  if (stylistUser) await notify(stylistUser, "New time confirmed", "The customer confirmed the new time (" + booking.date + " at " + formatTime(booking.startMinutes) + ").");
  ok(res, booking, "Your appointment is confirmed successfully");
};

async function cancelByCustomer(req, res, message, allowed) {
  const booking = await loadBooking(req, res, "customer", allowed);
  if (!booking) return;
  booking.status = "CANCELLED";
  await booking.save();
  const stylistUser = await getStylistUserId(booking.stylist);
  if (stylistUser) await notify(stylistUser, "Booking cancelled", "A customer cancelled a booking for " + booking.date + ".");
  ok(res, booking, message);
}

exports.declineNewTime = (req, res) => cancelByCustomer(req, res, "Booking cancelled", ["RESCHEDULE_PROPOSED"]);

// Paid bookings cannot be cancelled here because the refund rule is not decided yet
exports.cancelBooking = (req, res) => cancelByCustomer(req, res, "Booking cancelled", ["REQUESTED", "RESCHEDULE_PROPOSED", "ACCEPTED"]);

// used by the admin controller too
exports.isStylistFree = isStylistFree;
