const express = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const habitRoutes = require("./habit.routes");
const leaderboardRoutes = require("./leaderboard.routes");
const userRoutes = require("./user.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/habits", habitRoutes);
router.use("/leaderboard", leaderboardRoutes);
router.use("/user", userRoutes);

module.exports = router;
