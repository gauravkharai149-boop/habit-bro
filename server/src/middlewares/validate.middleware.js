const ApiError = require("../utils/ApiError");
const mongoose = require("mongoose");

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const requireFields = (fields) => (req, res, next) => {
  const missing = fields.filter((field) => req.body[field] === undefined);
  if (missing.length > 0) {
    return next(
      new ApiError(400, "Missing required fields", {
        missing
      })
    );
  }
  return next();
};

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;

  if (typeof name !== "string" || name.trim().length < 2) {
    return next(new ApiError(400, "Name must be at least 2 characters"));
  }

  if (!emailRegex.test(String(email).toLowerCase())) {
    return next(new ApiError(400, "Invalid email address"));
  }

  if (typeof password !== "string" || password.length < 8) {
    return next(new ApiError(400, "Password must be at least 8 characters"));
  }

  return next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!emailRegex.test(String(email).toLowerCase())) {
    return next(new ApiError(400, "Invalid email address"));
  }

  if (typeof password !== "string" || password.length < 8) {
    return next(new ApiError(400, "Invalid credentials"));
  }

  return next();
};

const validateGoogleAuth = (req, res, next) => {
  const { credential } = req.body;

  if (typeof credential !== "string" || credential.trim().length < 20) {
    return next(new ApiError(400, "Invalid Google credential"));
  }

  return next();
};

const validateObjectIdParam = (paramName) => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return next(new ApiError(400, `Invalid ${paramName}`));
  }
  return next();
};

const validateCreateHabit = (req, res, next) => {
  const {
    title,
    description,
    habitType = "simple",
    targetValue,
    checklistItems,
    reminderEnabled,
    reminderTimes = [],
    frequency = "daily",
    repeatDays = []
  } = req.body;

  if (typeof title !== "string" || title.trim().length < 1) {
    return next(new ApiError(400, "Habit name is required"));
  }

  if (title.trim().length > 60) {
    return next(new ApiError(400, "Habit name cannot exceed 60 characters"));
  }

  if (description !== undefined && typeof description !== "string") {
    return next(new ApiError(400, "Description must be a string"));
  }

  if (typeof description === "string" && description.trim().length > 150) {
    return next(new ApiError(400, "Description cannot exceed 150 characters"));
  }

  const allowedTypes = new Set(["simple", "numeric", "timer", "checklist"]);
  if (!allowedTypes.has(habitType)) {
    return next(new ApiError(400, "Invalid habit type"));
  }

  if (habitType === "numeric") {
    const numericTarget = Number(targetValue);
    if (!Number.isFinite(numericTarget) || numericTarget <= 0) {
      return next(new ApiError(400, "Numeric goal target must be greater than 0"));
    }
  }

  if (habitType === "timer") {
    const timerTarget = Number(targetValue);
    if (!Number.isFinite(timerTarget) || timerTarget <= 1) {
      return next(new ApiError(400, "Timer goal must be greater than 1 minute"));
    }
  }

  if (habitType === "checklist") {
    if (!Array.isArray(checklistItems) || checklistItems.filter((item) => String(item || "").trim()).length < 1) {
      return next(new ApiError(400, "Checklist habits require at least one checklist item"));
    }
  }

  if (reminderEnabled && (!Array.isArray(reminderTimes) || reminderTimes.length < 1)) {
    return next(new ApiError(400, "Add at least one reminder time"));
  }

  const allowedFrequency = new Set(["daily", "weekly_days", "x_per_week", "custom"]);
  if (!allowedFrequency.has(frequency)) {
    return next(new ApiError(400, "Invalid frequency"));
  }

  if ((frequency === "weekly_days" || frequency === "custom") && (!Array.isArray(repeatDays) || repeatDays.length < 1)) {
    return next(new ApiError(400, "Please select repeat days"));
  }

  return next();
};

const validateUpdateHabit = (req, res, next) => {
  const {
    title,
    description,
    habitType,
    targetValue,
    checklistItems,
    reminderEnabled,
    reminderTimes,
    frequency,
    repeatDays
  } = req.body;

  if (
    title === undefined &&
    description === undefined &&
    habitType === undefined &&
    targetValue === undefined &&
    checklistItems === undefined &&
    reminderEnabled === undefined &&
    reminderTimes === undefined &&
    frequency === undefined &&
    repeatDays === undefined
  ) {
    return next(new ApiError(400, "At least one field is required for update"));
  }

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length < 1) {
      return next(new ApiError(400, "Habit name is required"));
    }
    if (title.trim().length > 60) {
      return next(new ApiError(400, "Habit name cannot exceed 60 characters"));
    }
  }

  if (description !== undefined) {
    if (typeof description !== "string") {
      return next(new ApiError(400, "Description must be a string"));
    }
    if (description.trim().length > 150) {
      return next(new ApiError(400, "Description cannot exceed 150 characters"));
    }
  }

  if (habitType !== undefined) {
    const allowedTypes = new Set(["simple", "numeric", "timer", "checklist"]);
    if (!allowedTypes.has(habitType)) {
      return next(new ApiError(400, "Invalid habit type"));
    }
  }

  if (targetValue !== undefined) {
    const numericTarget = Number(targetValue);
    if (!Number.isFinite(numericTarget) || numericTarget < 0) {
      return next(new ApiError(400, "Invalid target value"));
    }
  }

  if (checklistItems !== undefined && !Array.isArray(checklistItems)) {
    return next(new ApiError(400, "Checklist items must be an array"));
  }

  if (reminderEnabled && (!Array.isArray(reminderTimes) || reminderTimes.length < 1)) {
    return next(new ApiError(400, "Add at least one reminder time"));
  }

  if (frequency !== undefined) {
    const allowedFrequency = new Set(["daily", "weekly_days", "x_per_week", "custom"]);
    if (!allowedFrequency.has(frequency)) {
      return next(new ApiError(400, "Invalid frequency"));
    }
  }

  if (repeatDays !== undefined && !Array.isArray(repeatDays)) {
    return next(new ApiError(400, "Repeat days must be an array"));
  }

  if ((frequency === "weekly_days" || frequency === "custom") && Array.isArray(repeatDays) && repeatDays.length < 1) {
    return next(new ApiError(400, "Please select repeat days"));
  }

  return next();
};

module.exports = {
  requireFields,
  validateRegister,
  validateLogin,
  validateGoogleAuth,
  validateObjectIdParam,
  validateCreateHabit,
  validateUpdateHabit
};
