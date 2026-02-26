const express = require("express");

const { protect } = require("../middlewares/auth.middleware");
const { uploadProfileImage } = require("../middlewares/upload.middleware");
const { requireFields } = require("../middlewares/validate.middleware");
const { updateUser, uploadAvatar, removeAvatar } = require("../controllers/user.controller");

const router = express.Router();

router.use(protect);

router.put("/update", requireFields(["name"]), updateUser);
router.put("/upload-avatar", uploadProfileImage, uploadAvatar);
router.delete("/upload-avatar", removeAvatar);

module.exports = router;
