const Habit = require("../models/Habit");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

const DAY_MS = 24 * 60 * 60 * 1000;

const xpByHabitType = {
  simple: 10,
  numeric: 15,
  timer: 20,
  checklist: 15
};

const getUtcDayStart = (date = new Date()) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

const getDaysDiff = (dateA, dateB) =>
  Math.floor((getUtcDayStart(dateA) - getUtcDayStart(dateB)) / DAY_MS);

const sanitizeChecklistItems = (checklistItems = []) =>
  (Array.isArray(checklistItems) ? checklistItems : [])
    .map((item) => {
      if (typeof item === "string") {
        return { text: item.trim(), completed: false };
      }
      return {
        text: String(item?.text || "").trim(),
        completed: Boolean(item?.completed)
      };
    })
    .filter((item) => item.text.length > 0)
    .slice(0, 20);

const sanitizeReminderTimes = (reminderTimes = []) =>
  (Array.isArray(reminderTimes) ? reminderTimes : [])
    .map((time) => String(time || "").trim())
    .filter(Boolean)
    .slice(0, 5);

const normalizeHabitPayload = (payload) => {
  const habitType = payload.habitType || "simple";
  const reminderEnabled = Boolean(payload.reminderEnabled);
  const checklistItems = sanitizeChecklistItems(payload.checklistItems);
  const targetValue = payload.targetValue !== undefined && payload.targetValue !== null && payload.targetValue !== ""
    ? Number(payload.targetValue)
    : null;

  return {
    title: String(payload.title || "").trim(),
    description: payload.description ? String(payload.description).trim() : "",
    icon: payload.icon ? String(payload.icon).trim().slice(0, 40) : "target",
    color: payload.color ? String(payload.color).trim().slice(0, 20) : "orange",
    habitType,
    targetValue,
    unit: payload.unit ? String(payload.unit).trim().slice(0, 30) : "",
    checklistItems: habitType === "checklist" ? checklistItems : [],
    frequency: payload.frequency || "daily",
    repeatDays: Array.isArray(payload.repeatDays) ? payload.repeatDays : [],
    reminderTimes: reminderEnabled ? sanitizeReminderTimes(payload.reminderTimes) : [],
    startDate: payload.startDate ? new Date(payload.startDate) : new Date(),
    endDate: payload.endDate ? new Date(payload.endDate) : null,
    xpValue: xpByHabitType[habitType] || 10
  };
};

const listHabits = asyncHandler(async (req, res) => {
  const includeArchived = String(req.query.includeArchived || "false") === "true";

  const filter = {
    userId: req.user._id,
    ...(includeArchived ? {} : { isArchived: false })
  };

  const habits = await Habit.find(filter).sort({ createdAt: -1 });

  res.status(200).json({ habits });
});

const createHabit = asyncHandler(async (req, res) => {
  const normalized = normalizeHabitPayload(req.body);

  const habit = await Habit.create({
    userId: req.user._id,
    ...normalized
  });

  res.status(201).json({
    message: "Habit created successfully",
    habit
  });
});

const updateHabit = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = normalizeHabitPayload(req.body);

  const habit = await Habit.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    updates,
    { new: true, runValidators: true }
  );

  if (!habit) {
    throw new ApiError(404, "Habit not found");
  }

  res.status(200).json({
    message: "Habit updated successfully",
    habit
  });
});

const archiveHabit = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const habit = await Habit.findOne({ _id: id, userId: req.user._id });
  if (!habit) {
    throw new ApiError(404, "Habit not found");
  }

  habit.isArchived = true;
  await habit.save();

  res.status(200).json({
    message: "Habit archived successfully",
    habit
  });
});

const deleteHabit = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const habit = await Habit.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!habit) {
    throw new ApiError(404, "Habit not found");
  }

  res.status(200).json({
    message: "Habit deleted successfully"
  });
});

const completeHabit = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const today = getUtcDayStart(new Date());

  const habit = await Habit.findOne({ _id: id, userId: req.user._id, isArchived: false });
  if (!habit) {
    throw new ApiError(404, "Habit not found");
  }

  const hasCompletedToday = habit.completedDates.some(
    (date) => getDaysDiff(today, date) === 0
  );
  if (hasCompletedToday) {
    throw new ApiError(409, "Habit already completed for today");
  }

  let latestCompletion = null;
  if (habit.completedDates.length > 0) {
    latestCompletion = habit.completedDates.reduce((latest, current) => {
      if (!latest) {
        return current;
      }
      return current > latest ? current : latest;
    }, null);
  }

  if (!latestCompletion) {
    habit.streakCount = 1;
  } else {
    const dayDiff = getDaysDiff(today, latestCompletion);
    if (dayDiff === 1) {
      habit.streakCount += 1;
    } else {
      habit.streakCount = 1;
    }
  }

  habit.streak = habit.streakCount;
  habit.completedDates.push(today);

  if (habit.habitType === "checklist" && habit.checklistItems.length > 0) {
    habit.checklistItems = habit.checklistItems.map((item) => ({
      text: item.text,
      completed: false
    }));
  }

  await habit.save();

  const user = await User.findById(req.user._id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const xpGained = Number(habit.xpValue) || 10;
  user.xp += xpGained;
  if (habit.streakCount > user.totalStreak) {
    user.totalStreak = habit.streakCount;
  }

  await user.save();

  req.user = user;

  res.status(200).json({
    message: "Habit marked as complete",
    habit,
    xpGained,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      googleId: user.googleId,
      profileImage: user.profileImage,
      googleImage: user.googleImage,
      xp: user.xp,
      totalStreak: user.totalStreak,
      createdAt: user.createdAt
    }
  });
});

const toggleChecklistItem = asyncHandler(async (req, res) => {
  const { id, itemIndex } = req.params;
  const index = Number.parseInt(itemIndex, 10);

  if (Number.isNaN(index) || index < 0) {
    throw new ApiError(400, "Invalid checklist item index");
  }

  const habit = await Habit.findOne({ _id: id, userId: req.user._id, isArchived: false });
  if (!habit) {
    throw new ApiError(404, "Habit not found");
  }

  if (habit.habitType !== "checklist") {
    throw new ApiError(400, "This habit does not support checklist items");
  }

  if (!Array.isArray(habit.checklistItems) || index >= habit.checklistItems.length) {
    throw new ApiError(404, "Checklist item not found");
  }

  habit.checklistItems[index].completed = !habit.checklistItems[index].completed;
  await habit.save();

  res.status(200).json({
    message: "Checklist item updated",
    habit
  });
});

module.exports = {
  listHabits,
  createHabit,
  updateHabit,
  archiveHabit,
  deleteHabit,
  completeHabit,
  toggleChecklistItem
};
