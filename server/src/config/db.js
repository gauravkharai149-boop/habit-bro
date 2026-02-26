const mongoose = require("mongoose");
const { MONGODB_URI, NODE_ENV } = require("./env");

const connectDB = async () => {
  try {
    mongoose.set("strictQuery", true);

    await mongoose.connect(MONGODB_URI, {
      autoIndex: NODE_ENV !== "production"
    });

    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
