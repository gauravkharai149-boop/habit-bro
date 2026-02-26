const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    password: {
      type: String,
      select: false,
      minlength: 8,
      default: null
    },
    googleId: {
      type: String,
      default: null
    },
    profileImage: {
      type: String,
      default: null
    },
    googleImage: {
      type: String,
      default: null
    },
    xp: {
      type: Number,
      default: 0,
      min: 0
    },
    totalStreak: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: true }
  }
);

userSchema.index({ googleId: 1 }, { sparse: true });
userSchema.index({ xp: -1, totalStreak: -1, createdAt: 1 });

module.exports = mongoose.model("User", userSchema);
