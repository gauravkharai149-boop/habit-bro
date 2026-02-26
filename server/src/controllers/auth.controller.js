const bcrypt = require("bcrypt");
const { OAuth2Client } = require("google-auth-library");
const fs = require("fs");
const path = require("path");

const User = require("../models/User");
const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");
const generateToken = require("../utils/generateToken");
const { GOOGLE_CLIENT_ID } = require("../config/env");

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  googleId: user.googleId,
  profileImage: user.profileImage,
  googleImage: user.googleImage,
  xp: user.xp,
  totalStreak: user.totalStreak,
  createdAt: user.createdAt
});

const deleteLocalProfileImage = async (imageUrl) => {
  const uploadPrefix = "/uploads/profile-images/";
  if (!imageUrl || !imageUrl.startsWith(uploadPrefix)) {
    return;
  }

  const fileName = path.basename(imageUrl);
  const absolutePath = path.join(process.cwd(), "uploads", "profile-images", fileName);

  try {
    await fs.promises.unlink(absolutePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};

const register = asyncHandler(async (req, res) => {
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(409, "User already exists with this email");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email,
    password: hashedPassword
  });

  const token = generateToken(user);

  res.status(201).json({
    message: "Registration successful",
    token,
    user: sanitizeUser(user)
  });
});

const login = asyncHandler(async (req, res) => {
  const email = req.body.email.trim().toLowerCase();
  const password = req.body.password;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !user.password) {
    throw new ApiError(401, "Invalid email or password");
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  const token = generateToken(user);

  res.status(200).json({
    message: "Login successful",
    token,
    user: sanitizeUser(user)
  });
});

const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: GOOGLE_CLIENT_ID
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email || !payload.sub) {
    throw new ApiError(401, "Invalid Google token");
  }

  const email = payload.email.toLowerCase();
  const name = payload.name || "Google User";
  const googleId = payload.sub;
  const googleImage = typeof payload.picture === "string" ? payload.picture : null;

  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name,
      email,
      googleId,
      googleImage
    });
  } else {
    if (!user.googleId) {
      user.googleId = googleId;
    }
    if (googleImage) {
      user.googleImage = googleImage;
    }
    await user.save();
  }

  const token = generateToken(user);

  res.status(200).json({
    message: "Google authentication successful",
    token,
    user: sanitizeUser(user)
  });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({
    user: sanitizeUser(req.user)
  });
});

const uploadProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Profile image file is required");
  }

  const user = req.user;
  const nextProfileImage = `/uploads/profile-images/${req.file.filename}`;

  if (user.profileImage && user.profileImage !== nextProfileImage) {
    await deleteLocalProfileImage(user.profileImage);
  }

  user.profileImage = nextProfileImage;
  await user.save();

  res.status(200).json({
    message: "Profile image updated",
    user: sanitizeUser(user)
  });
});

const removeProfileImage = asyncHandler(async (req, res) => {
  const user = req.user;

  if (user.profileImage) {
    await deleteLocalProfileImage(user.profileImage);
    user.profileImage = null;
    await user.save();
  }

  res.status(200).json({
    message: "Profile image removed",
    user: sanitizeUser(user)
  });
});

module.exports = {
  register,
  login,
  googleAuth,
  me,
  uploadProfileImage,
  removeProfileImage
};
