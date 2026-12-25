const mongoose = require("mongoose");

// The date is kept as text ("2026-12-21") and the time as minutes after midnight (10:30 = 630).
// This is easy to compare and has no time zone problems.
const appointmentSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    salon: { type: mongoose.Schema.Types.ObjectId, ref: "Salon", required: true },
    branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", required: true },
    stylist: { type: mongoose.Schema.Types.ObjectId, ref: "Stylist", required: true },
    services: [{ service: mongoose.Schema.Types.ObjectId, name: String, price: Number, duration: Number }],
    date: { type: String, required: true },
    startMinutes: { type: Number, required: true },
    endMinutes: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 }, // first service offer
    advanceAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["REQUESTED", "RESCHEDULE_PROPOSED", "ACCEPTED", "CONFIRMED", "COMPLETED", "REJECTED", "CANCELLED"],
      default: "REQUESTED",
    },
    paymentStatus: { type: String, enum: ["UNPAID", "ADVANCE_PAID", "PAID"], default: "UNPAID" },
    proposedDate: String,
    proposedStartMinutes: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
