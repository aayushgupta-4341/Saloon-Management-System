const crypto = require("crypto");
const Razorpay = require("razorpay");
const Appointment = require("../models/Appointment");
const Payment = require("../models/Payment");
const Stylist = require("../models/Stylist");
const { ok, fail } = require("../utils/response");
const { notify } = require("../utils/helpers");

const ADVANCE_PERCENT = 30; // assumption: the PDF does not say how much the advance is

function hasRazorpayKeys() {
  return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

// Tells the website if real payment or demo payment is active
exports.getConfig = (req, res) => ok(res, { razorpayEnabled: hasRazorpayKeys() });

// Step 1: the customer chooses full / advance / remaining and we create an order
exports.createOrder = async (req, res) => {
  const { appointmentId, type } = req.body;
  const booking = await Appointment.findById(appointmentId);
  if (!booking || String(booking.customer) !== String(req.user._id)) return fail(res, 404, "Booking not found");

  let amount;
  if (type === "remaining") {
    if (booking.status !== "COMPLETED" || booking.paymentStatus !== "ADVANCE_PAID") {
      return fail(res, 409, "The remaining amount can be paid after the service is completed");
    }
    amount = booking.remainingAmount;
  } else if (type === "full" || type === "advance") {
    if (booking.status !== "ACCEPTED" || booking.paymentStatus !== "UNPAID") {
      return fail(res, 409, "This booking cannot be paid right now");
    }
    amount = type === "full" ? booking.totalAmount : Math.round((booking.totalAmount * ADVANCE_PERCENT) / 100);
  } else {
    return fail(res, 400, "Please select a payment method");
  }
  if (amount < 1) return fail(res, 400, "Nothing to pay");

  let orderId;
  const useRazorpay = hasRazorpayKeys();
  if (useRazorpay) {
    try {
      const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
      const order = await razorpay.orders.create({ amount: amount * 100, currency: "INR", receipt: "bk_" + booking._id });
      orderId = order.id;
    } catch (error) {
      console.log("Razorpay error:", error.message);
      return fail(res, 502, "Payment service is not reachable. Please try again");
    }
  } else {
    orderId = "demo_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
  }

  const payment = await Payment.create({
    customer: req.user._id,
    appointment: booking._id,
    amount,
    type,
    gateway: useRazorpay ? "razorpay" : "demo",
    orderId,
  });

  ok(res, {
    mode: useRazorpay ? "razorpay" : "demo",
    paymentId: payment._id,
    orderId,
    amount,
    keyId: useRazorpay ? process.env.RAZORPAY_KEY_ID : undefined,
  }, "Order created", 201);
};

// Marks a payment as paid (only once) and updates the booking
async function markPaid(payment, gatewayPaymentId) {
  const claimed = await Payment.findOneAndUpdate(
    { _id: payment._id, status: "created" },
    { status: "paid", paymentId: gatewayPaymentId, paidAt: new Date() }
  );
  if (!claimed) return; // already handled

  const booking = await Appointment.findById(payment.appointment);
  const canUse =
    payment.type === "remaining"
      ? booking.status === "COMPLETED" && booking.paymentStatus === "ADVANCE_PAID"
      : booking.status === "ACCEPTED" && booking.paymentStatus === "UNPAID";

  if (!canUse) {
    // The booking changed while the customer was paying, so the money needs a manual refund
    await Payment.updateOne({ _id: payment._id }, { status: "refund_pending" });
    console.log("Payment " + gatewayPaymentId + " needs a refund. Booking is " + booking.status);
    return;
  }

  if (payment.type === "advance") {
    booking.advanceAmount = payment.amount;
    booking.remainingAmount = booking.totalAmount - payment.amount;
    booking.paymentStatus = "ADVANCE_PAID";
  } else {
    booking.remainingAmount = 0;
    booking.paymentStatus = "PAID";
  }
  if (payment.type !== "remaining") booking.status = "CONFIRMED";
  await booking.save();

  const stylist = await Stylist.findById(booking.stylist);
  if (stylist) await notify(stylist.user, "Payment received", "The customer paid for a booking on " + booking.date + ".");
}

// Step 2 (real Razorpay): check the signature sent by the checkout window
exports.verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!hasRazorpayKeys()) return fail(res, 503, "Online payment is not set up yet");

  const payment = await Payment.findOne({ orderId: razorpay_order_id, customer: req.user._id });
  if (!payment) return fail(res, 404, "Payment not found");

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");
  if (expected !== razorpay_signature) return fail(res, 400, "Payment could not be verified");

  await markPaid(payment, razorpay_payment_id);
  ok(res, null, "Payment successful");
};

// Step 2 (demo): works only when Razorpay keys are NOT set
exports.demoPay = async (req, res) => {
  if (hasRazorpayKeys()) return fail(res, 400, "Demo payment is turned off");
  const payment = await Payment.findOne({ _id: req.body.paymentId, customer: req.user._id, gateway: "demo", status: "created" });
  if (!payment) return fail(res, 404, "Payment not found");
  await markPaid(payment, "demo_pay_" + Date.now());
  ok(res, null, "Payment successful");
};

// Demo only: the customer presses "failed payment" in the demo payment window
exports.demoFail = async (req, res) => {
  if (hasRazorpayKeys()) return fail(res, 400, "Demo payment is turned off");
  const payment = await Payment.findOne({ _id: req.body.paymentId, customer: req.user._id, gateway: "demo", status: "created" });
  if (!payment) return fail(res, 404, "Payment not found");
  payment.status = "failed";
  await payment.save();
  ok(res, null, "Payment failed");
};

// Razorpay calls this by itself. It is protected by the webhook signature.
exports.webhook = async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return fail(res, 503, "Webhook is not set up");
  const expected = crypto.createHmac("sha256", secret).update(req.rawBody || "").digest("hex");
  if (expected !== req.headers["x-razorpay-signature"]) return fail(res, 400, "Invalid signature");

  const entity = req.body && req.body.payload && req.body.payload.payment && req.body.payload.payment.entity;
  if (entity && entity.order_id) {
    const payment = await Payment.findOne({ orderId: entity.order_id });
    if (payment && req.body.event === "payment.captured" && entity.amount === payment.amount * 100) {
      await markPaid(payment, entity.id);
    } else if (payment && req.body.event === "payment.failed") {
      await Payment.updateOne({ _id: payment._id, status: "created" }, { status: "failed" });
    }
  }
  res.json({ success: true });
};

exports.getHistory = async (req, res) => {
  const payments = await Payment.find({ customer: req.user._id, status: { $ne: "created" } })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate({ path: "appointment", select: "date startMinutes stylist", populate: { path: "stylist", select: "user", populate: { path: "user", select: "name" } } });
  ok(res, payments);
};
