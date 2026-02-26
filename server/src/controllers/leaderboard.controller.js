const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

const getLeaderboard = asyncHandler(async (req, res) => {
  const pageRaw = Number.parseInt(req.query.page, 10);
  const limitRaw = Number.parseInt(req.query.limit, 10);

  const page = Number.isNaN(pageRaw) || pageRaw < 1 ? 1 : pageRaw;
  const limit =
    Number.isNaN(limitRaw) || limitRaw < 1
      ? DEFAULT_LIMIT
      : Math.min(limitRaw, MAX_LIMIT);

  const skip = (page - 1) * limit;

  const [users, totalUsers] = await Promise.all([
    User.find({}, "name email xp totalStreak profileImage googleImage createdAt")
      .sort({ xp: -1, totalStreak: -1, createdAt: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments()
  ]);

  const entries = users.map((user, index) => ({
    rank: skip + index + 1,
    id: user._id,
    name: user.name,
    email: user.email,
    profileImage: user.profileImage,
    googleImage: user.googleImage,
    xp: user.xp,
    totalStreak: user.totalStreak,
    createdAt: user.createdAt
  }));

  res.status(200).json({
    page,
    limit,
    totalUsers,
    totalPages: Math.max(1, Math.ceil(totalUsers / limit)),
    entries
  });
});

module.exports = {
  getLeaderboard
};
