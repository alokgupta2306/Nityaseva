import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { otpSendLimiter } from "../middleware/rateLimiters.js";
import { sendOtp, verifyOtp } from "../controllers/otpController.js";

const router = Router();

router.post("/send", protect, requireRole("helper"), otpSendLimiter, sendOtp);
router.post("/verify", protect, requireRole("helper"), verifyOtp);

export default router;