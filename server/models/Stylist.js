const mongoose = require("mongoose");

const stylistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    salon: { type: mongoose.Schema.Types.ObjectId, ref: "Salon", required: true },
    branch: { type: mongoose.Schema.Types.ObjectId, ref: "Branch", required: true },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    qualification: String,
    specialization: { type: String, required: true },
    experience: { type: Number, default: 0 },
    languages: [String],
    certifications: [{ title: String, image: String }],
    // work photos. Customers can like them, likedBy keeps the ids of the users who liked
    gallery: [{ image: String, title: String, likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }] }],
    country: { type: String, default: "India" },
    offDays: [String], // dates like "2026-12-25" when the stylist is not available
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Stylist", stylistSchema);
