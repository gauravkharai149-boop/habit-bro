const fs = require("fs");
const path = require("path");

const ApiError = require("../utils/ApiError");
const asyncHandler = require("../utils/asyncHandler");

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

const updateUser = asyncHandler(async (req, res) => {
  const nextName = String(req.body.name || "").trim();
  if (nextName.length < 2 || nextName.length > 60) {
    throw new ApiError(400, "Name must be between 2 and 60 characters");
  }

  req.user.name = nextName;
  await req.user.save();

  res.status(200).json({
    message: "Profile updated",
    user: sanitizeUser(req.user)
  });
});

const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Avatar image file is required");
  }

  const nextProfileImage = `/uploads/profile-images/${req.file.filename}`;
  if (req.user.profileImage && req.user.profileImage !== nextProfileImage) {
    await deleteLocalProfileImage(req.user.profileImage);
  }

  req.user.profileImage = nextProfileImage;
  await req.user.save();

  res.status(200).json({
    message: "Avatar updated",
    user: sanitizeUser(req.user)
  });
});

const removeAvatar = asyncHandler(async (req, res) => {
  if (req.user.profileImage) {
    await deleteLocalProfileImage(req.user.profileImage);
    req.user.profileImage = null;
    await req.user.save();
  }

  res.status(200).json({
    message: "Avatar removed",
    user: sanitizeUser(req.user)
  });
});

module.exports = {
  updateUser,
  uploadAvatar,
  removeAvatar
};
