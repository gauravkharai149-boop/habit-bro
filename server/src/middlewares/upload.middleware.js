const fs = require("fs");
const path = require("path");
const multer = require("multer");

const ApiError = require("../utils/ApiError");

const MAX_FILE_SIZE = 2 * 1024 * 1024;
const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const uploadDir = path.join(process.cwd(), "uploads", "profile-images");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const safeExtension = allowedExtensions.has(extension) ? extension : ".jpg";
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `profile-${unique}${safeExtension}`);
  }
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  const validMime = allowedMimeTypes.has(file.mimetype);
  const validExtension = allowedExtensions.has(extension);

  if (!validMime || !validExtension) {
    cb(new ApiError(400, "Only JPG, PNG, and WEBP images are allowed"));
    return;
  }

  cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE
  },
  fileFilter
});

const uploadProfileImage = (req, res, next) => {
  upload.single("profileImage")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      next(new ApiError(400, "Image must be 2MB or smaller"));
      return;
    }

    next(error);
  });
};

module.exports = {
  uploadProfileImage
};
