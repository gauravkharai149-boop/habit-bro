const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 60
    },
    description: {
      type: String,
      trim: true,
      maxlength: 150,
      default: ""
    },
    icon: {
      type: String,
      trim: true,
      default: "target"
    },
    color: {
      type: String,
      trim: true,
      default: "orange"
    },
    habitType: {
      type: String,
      enum: ["simple", "numeric", "timer", "checklist"],
      default: "simple"
    },
    targetValue: {
      type: Number,
      min: 0,
      default: null
    },
    unit: {
      type: String,
      trim: true,
      maxlength: 30,
      default: ""
    },
    checklistItems: {
      type: [
        new mongoose.Schema(
          {
            text: { type: String, trim: true, maxlength: 80, required: true },
            completed: { type: Boolean, default: false }
          },
          { _id: false }
        )
      ],
      default: []
    },
    frequency: {
      type: String,
      enum: ["daily", "weekly_days", "x_per_week", "custom"],
      default: "daily"
    },
    repeatDays: {
      type: [String],
      default: []
    },
    reminderTimes: {
      type: [String],
      default: []
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date,
      default: null
    },
    xpValue: {
      type: Number,
      min: 0,
      default: 10
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    streakCount: {
      type: Number,
      default: 0,
      min: 0
    },
    streak: {
      type: Number,
      default: 0,
      min: 0
    },
    completedDates: {
      type: [Date],
      default: []
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: true }
  }
);

habitSchema.index({ userId: 1, isArchived: 1, createdAt: -1 });

module.exports = mongoose.model("Habit", habitSchema);
