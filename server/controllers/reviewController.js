const Appointment = require("../models/Appointment");
const Review = require("../models/Review");
const Stylist = require("../models/Stylist");
const { ok, fail } = require("../utils/response");
const { notify } = require("../utils/helpers");

exports.createReview = async (req, res) => {
  const { appointmentId, rating, comment } = req.body;
  const stars = Number(rating);
  if (!stars || !comment || !comment.trim() || stars < 1 || stars > 5) {
    return fail(res, 400, "you should select the rating and write review before submitting");
  }

  const booking = await Appointment.findById(appointmentId);
  if (!booking || String(booking.customer) !== String(req.user._id)) return fail(res, 404, "Booking not found");
  if (booking.status !== "COMPLETED") return fail(res, 409, "You can review a booking after the service is completed");
  if (await Review.findOne({ appointment: booking._id })) return fail(res, 409, "You have already reviewed this booking");

  await Review.create({ customer: req.user._id, stylist: booking.stylist, appointment: booking._id, rating: stars, comment: comment.trim() });

  // New average = (old average x old count + new rating) / (old count + 1)
  const stylist = await Stylist.findById(booking.stylist);
  const total = stylist.ratingAverage * stylist.ratingCount + stars;
  stylist.ratingCount += 1;
  stylist.ratingAverage = Math.round((total / stylist.ratingCount) * 100) / 100;
  await stylist.save();

  await notify(stylist.user, "New review", "A customer rated you " + stars + " out of 5.");
  ok(res, null, "you have provided rating and review successfully to stylist", 201);
};
