const mongoose = require("mongoose");
const Salon = require("../models/Salon");
const User = require("../models/User");
const Category = require("../models/Category");
const Branch = require("../models/Branch");
const Stylist = require("../models/Stylist");
const Appointment = require("../models/Appointment");
const Payment = require("../models/Payment");
const appointmentController = require("./appointmentController");
const { notify } = require("../utils/helpers");
const { ok, fail } = require("../utils/response");

exports.getSalons = async (req, res) => {
  const salons = await Salon.find().sort({ createdAt: -1 }).populate("owner", "name mobile");
  const ids = salons.map((s) => s._id);
  const branches = await Branch.find({ salon: { $in: ids } }).select("salon");
  const stylists = await Stylist.find({ salon: { $in: ids } }).select("salon");
  const count = (list, salon) => list.filter((item) => String(item.salon) === String(salon._id)).length;

  ok(res, salons.map((salon) => ({ ...salon.toObject(), branchCount: count(branches, salon), stylistCount: count(stylists, salon) })));
};

exports.setSalonStatus = async (req, res) => {
  const { status } = req.body;
  if (!["approved", "suspended"].includes(status)) return fail(res, 400, "Status must be approved or suspended");
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Salon not found");
  const salon = await Salon.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate("owner", "name mobile");
  if (!salon) return fail(res, 404, "Salon not found");
  ok(res, salon, "Salon updated");
};

exports.getUsers = async (req, res) => {
  ok(res, await User.find().sort({ createdAt: -1 }).limit(200));
};

exports.setUserStatus = async (req, res) => {
  const { status } = req.body;
  if (!["active", "suspended"].includes(status)) return fail(res, 400, "Status must be active or suspended");
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "User not found");
  if (String(req.params.id) === String(req.user._id)) return fail(res, 400, "You cannot suspend your own account");
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!user) return fail(res, 404, "User not found");
  ok(res, user, "User updated");
};

// parentId is optional. With it we create a sub category.
exports.addCategory = async (req, res) => {
  const { name, parentId } = req.body;
  if (!name || !name.trim()) return fail(res, 400, "Please enter the category name");

  let parent = null;
  if (parentId) {
    parent = mongoose.isValidObjectId(parentId) ? await Category.findOne({ _id: parentId, parent: null }) : null;
    if (!parent) return fail(res, 400, "Main category not found");
  }
  const slug = (parent ? parent.slug + "-" : "") + name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  if (await Category.findOne({ slug })) return fail(res, 409, "This category already exists");

  const category = await Category.create({ name: name.trim(), slug, parent: parent ? parent._id : null });
  ok(res, category, "Category added", 201);
};

// ---------- bookings: overview and status management ----------
// What the admin may change. Paid bookings cannot be cancelled here because the refund rule is not decided.
const ADMIN_CHANGES = {
  REQUESTED: ["ACCEPTED", "REJECTED", "CANCELLED"],
  RESCHEDULE_PROPOSED: ["CANCELLED"],
  ACCEPTED: ["CANCELLED"],
  CONFIRMED: ["COMPLETED"],
};

exports.getBookings = async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const bookings = await Appointment.find(filter)
    .sort({ createdAt: -1 })
    .limit(200)
    .populate({ path: "stylist", select: "user", populate: { path: "user", select: "name" } })
    .populate("customer", "name mobile")
    .populate("salon", "name")
    .populate("branch", "area");
  ok(res, bookings.map((b) => ({ ...b.toObject(), allowedChanges: ADMIN_CHANGES[b.status] || [] })));
};

exports.setBookingStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Booking not found");
  const booking = await Appointment.findById(req.params.id);
  if (!booking) return fail(res, 404, "Booking not found");

  const { status } = req.body;
  if (!(ADMIN_CHANGES[booking.status] || []).includes(status)) {
    return fail(res, 409, "This booking cannot be changed from " + booking.status + " to " + status);
  }
  if (status === "ACCEPTED" && !(await appointmentController.isStylistFree(booking.stylist, booking.date, booking.startMinutes, booking.endMinutes, booking._id))) {
    return fail(res, 409, "This time slot is no longer available");
  }

  booking.status = status;
  await booking.save();
  await notify(booking.customer, "Booking " + status.toLowerCase(), "The admin changed your booking status to " + status.toLowerCase() + ".");
  ok(res, booking, "Booking updated");
};

// ---------- payment overview ----------
exports.getPayments = async (req, res) => {
  const payments = await Payment.find({ status: { $ne: "created" } })
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("customer", "name mobile")
    .populate({ path: "appointment", select: "date stylist", populate: { path: "stylist", select: "user", populate: { path: "user", select: "name" } } });

  const paid = payments.filter((p) => p.status === "paid");
  ok(res, {
    totalPaid: paid.reduce((sum, p) => sum + p.amount, 0),
    paidCount: paid.length,
    failedCount: payments.filter((p) => p.status === "failed").length,
    refundPendingCount: payments.filter((p) => p.status === "refund_pending").length,
    payments,
  });
};
