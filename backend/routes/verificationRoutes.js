import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { uploadVerificationDocs, handleUploadError } from "../middleware/upload.js";
import { submitVerification, getMyVerification } from "../controllers/verificationController.js";

const router = Router();

router.post(
  "/",
  protect,
  requireRole("helper"),
  uploadVerificationDocs,
  handleUploadError,
  submitVerification
);
router.get("/", protect, requireRole("helper"), getMyVerification);

export default router;