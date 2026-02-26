const http = require("http");
const mongoose = require("mongoose");
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

// ✅ Use Render's dynamic PORT
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // ✅ Check required env variables
    if (!process.env.MONGODB_URI) {
      console.error("❌ MONGODB_URI is not defined");
      process.exit(1);
    }

    if (!process.env.JWT_SECRET) {
      console.error("❌ JWT_SECRET is not defined");
      process.exit(1);
    }

    // ✅ Connect to MongoDB
    await connectDB();
    console.log("✅ MongoDB Connected");

    const server = http.createServer(app);

    server.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });

    // ✅ Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n${signal} received. Shutting down gracefully...`);

      server.close(async () => {
        try {
          await mongoose.connection.close();
          console.log("✅ MongoDB connection closed");
          process.exit(0);
        } catch (err) {
          console.error("❌ Error during shutdown:", err);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {
    console.error("❌ Server startup failed:", error);
    process.exit(1);
  }
};

// ✅ Handle unhandled errors
process.on("uncaughtException", (err) => {
  console.error("❌ Uncaught Exception:", err);
  process.exit(1);
});

process.on("unhandledRejection", (err) => {
  console.error("❌ Unhandled Rejection:", err);
  process.exit(1);
});

startServer();