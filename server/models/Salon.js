const mongoose = require("mongoose");

const salonSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    description: String,
    phone: String,
    address: String,
    city: String,
    state: String,
    gallery: [String],
    salonType: { type: String, enum: ["Unisex", "Men", "Women"], default: "Unisex" },
    brands: [String],
    status: { type: String, enum: ["pending", "approved", "suspended"], default: "pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Salon", salonSchema);
