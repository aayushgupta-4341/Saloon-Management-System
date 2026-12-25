const express = require("express");
const cors = require("cors");
const path = require("path");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Allow local development and the deployed frontend URL(s).
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server tools and local requests without an Origin header.
    if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("This website is not allowed to access the API."));
  },
  credentials: true,
}));

// rawBody is needed only to check the Razorpay webhook signature
app.use(express.json({ limit: "100kb", verify: (req, res, buf) => { req.rawBody = buf; } }));

// Uploaded photos are served from here
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/api/health", (req, res) => res.json({ success: true, message: "API is running" }));

app.use("/api", require("./routes/authRoutes"));
app.use("/api", require("./routes/catalogRoutes"));
app.use("/api", require("./routes/bookingRoutes"));
app.use("/api", require("./routes/manageRoutes"));

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));
app.use(errorHandler);

module.exports = app;
