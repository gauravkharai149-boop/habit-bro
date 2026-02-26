const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const path = require("path");

const { CLIENT_URL } = require("./config/env");
const { apiLimiter } = require("./middlewares/rateLimiter");
const routes = require("./routes");
const notFound = require("./middlewares/notFound");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);

app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api", apiLimiter, routes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Habit Buddy API is running"
  });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
