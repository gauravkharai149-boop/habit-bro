const express = require("express");

const {
  register,
  login,
  googleAuth,
  me,
  uploadProfileImage,
  removeProfileImage
} = require("../controllers/auth.controller");
const { authLimiter } = require("../middlewares/rateLimiter");
const { protect } = require("../middlewares/auth.middleware");
const { uploadProfileImage: uploadProfileImageMiddleware } = require("../middlewares/upload.middleware");
const {
  requireFields,
  validateRegister,
  validateLogin,
  validateGoogleAuth
} = require("../middlewares/validate.middleware");

const router = express.Router();

router.use(authLimiter);

router.post(
  "/register",
  requireFields(["name", "email", "password"]),
  validateRegister,
  register
);

router.post(
  "/login",
  requireFields(["email", "password"]),
  validateLogin,
  login
);

router.post(
  "/google",
  requireFields(["credential"]),
  validateGoogleAuth,
  googleAuth
);

router.get("/me", protect, me);
router.post("/profile-image", protect, uploadProfileImageMiddleware, uploadProfileImage);
router.delete("/profile-image", protect, removeProfileImage);

module.exports = router;
