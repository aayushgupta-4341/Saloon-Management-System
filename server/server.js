require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");
const { addSampleData } = require("./seed");

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.MONGODB_URI) {
    console.log("MONGODB_URI is empty. Open server/.env and paste your MongoDB link.");
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.log("Could not connect to MongoDB:", error.message);
    console.log("Check your link, your password, and Network Access in MongoDB Atlas.");
    process.exit(1);
  }

  try {
    // First run: put sample salons, stylists and services in an empty database.
    await addSampleData();
  } catch (error) {
    console.error("Could not prepare sample data:", error);
    process.exit(1);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Server startup failed:", error);
  process.exit(1);
});
