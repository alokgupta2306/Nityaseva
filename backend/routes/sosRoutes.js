import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { sosLimiter } from "../middleware/rateLimiters.js";
import { triggerSos } from "../controllers/sosController.js";

const router = Router();

router.post("/", protect, requireRole("helper"), sosLimiter, triggerSos);

export default router;