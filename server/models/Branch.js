const mongoose = require("mongoose");

const branchSchema = new mongoose.Schema(
  {
    salon: { type: mongoose.Schema.Types.ObjectId, ref: "Salon", required: true },
    name: { type: String, required: true, trim: true },
    address: String,
    city: { type: String, required: true },
    area: { type: String, required: true },
    phone: String,
    openingTime: { type: String, default: "09:00" },
    closingTime: { type: String, default: "21:00" },
    panNumber: String,
    latitude: Number, // optional, used to show the distance to the customer
    longitude: Number,
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Branch", branchSchema);
