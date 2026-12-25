const Appointment = require("../models/Appointment");
const Payment = require("../models/Payment");
const Salon = require("../models/Salon");
const Stylist = require("../models/Stylist");
const User = require("../models/User");
const { ok } = require("../utils/response");
const { getIndiaNow } = require("../utils/helpers");

const addUp = (payments) => payments.reduce((sum, p) => sum + p.amount, 0);

// Counts bookings of one status for the given filter
const countStatus = (filter, ...statuses) => Appointment.countDocuments({ ...filter, status: { $in: statuses } });

exports.getDashboard = async (req, res) => {
  const user = req.user;

  if (user.role === "customer") {
    const filter = { customer: user._id };
    const paid = await Payment.find({ customer: user._id, status: "paid" });
    return ok(res, {
      title: "Your dashboard",
      stats: [
        { label: "Upcoming bookings", value: await countStatus(filter, "REQUESTED", "RESCHEDULE_PROPOSED", "ACCEPTED", "CONFIRMED") },
        { label: "Completed", value: await countStatus(filter, "COMPLETED") },
        { label: "Cancelled or rejected", value: await countStatus(filter, "CANCELLED", "REJECTED") },
        { label: "Total paid", value: addUp(paid), money: true },
      ],
    });
  }

  if (user.role === "stylist") {
    const stylist = await Stylist.findOne({ user: user._id });
    const filter = { stylist: stylist ? stylist._id : null };
    const today = await Appointment.countDocuments({ ...filter, date: getIndiaNow().date, status: { $in: ["ACCEPTED", "CONFIRMED"] } });
    return ok(res, {
      title: "Stylist dashboard",
      stats: [
        { label: "Today's appointments", value: today },
        { label: "Pending requests", value: await countStatus(filter, "REQUESTED") },
        { label: "Accepted", value: await countStatus(filter, "ACCEPTED", "CONFIRMED") },
        { label: "Rejected", value: await countStatus(filter, "REJECTED") },
        { label: "Reschedule proposed", value: await countStatus(filter, "RESCHEDULE_PROPOSED") },
        { label: "Completed", value: await countStatus(filter, "COMPLETED") },
      ],
    });
  }

  if (user.role === "owner") {
    const salons = await Salon.find({ owner: user._id });
    const salonIds = salons.map((s) => s._id);
    const filter = { salon: { $in: salonIds } };
    const bookings = await Appointment.find(filter).select("_id");
    const paid = await Payment.find({ appointment: { $in: bookings.map((b) => b._id) }, status: "paid" });
    return ok(res, {
      title: "Salon owner dashboard",
      stats: [
        { label: "Total bookings", value: bookings.length },
        { label: "Pending requests", value: await countStatus(filter, "REQUESTED") },
        { label: "Accepted", value: await countStatus(filter, "ACCEPTED", "CONFIRMED") },
        { label: "Completed", value: await countStatus(filter, "COMPLETED") },
        { label: "Total revenue", value: addUp(paid), money: true },
        { label: "Stylists", value: await Stylist.countDocuments({ salon: { $in: salonIds } }) },
      ],
    });
  }

  // admin
  const paid = await Payment.find({ status: "paid" });
  ok(res, {
    title: "Admin dashboard",
    stats: [
      { label: "Total users", value: await User.countDocuments() },
      { label: "Total salons", value: await Salon.countDocuments() },
      { label: "Salons waiting for approval", value: await Salon.countDocuments({ status: "pending" }) },
      { label: "Total stylists", value: await Stylist.countDocuments() },
      { label: "Total appointments", value: await Appointment.countDocuments() },
      { label: "Verified payments", value: addUp(paid), money: true },
      { label: "Refunds pending", value: await Payment.countDocuments({ status: "refund_pending" }) },
    ],
  });
};
