import multer from "multer";
import { sendError } from "../utils/response.js";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

export const uploadVerificationDocs = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
}).fields([
  { name: "idPhoto", maxCount: 1 },
  { name: "selfie", maxCount: 1 },
]);

export const handleUploadError = (err, req, res, next) => {
  if (err) {
    return sendError(res, err.message || "File upload error", 400);
  }
  next();
};