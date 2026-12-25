const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment", required: true },
    amount: { type: Number, required: true }, // rupees
    type: { type: String, enum: ["full", "advance", "remaining"], required: true },
    gateway: { type: String, enum: ["razorpay", "demo"], required: true },
    orderId: { type: String, required: true, unique: true },
    paymentId: String,
    status: { type: String, enum: ["created", "paid", "failed", "refund_pending"], default: "created" },
    paidAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
