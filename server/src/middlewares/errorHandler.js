const { NODE_ENV } = require("../config/env");

const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal server error";

  res.status(statusCode).json({
    message,
    details: err.details || null,
    stack: NODE_ENV === "production" ? undefined : err.stack
  });
};

module.exports = errorHandler;
