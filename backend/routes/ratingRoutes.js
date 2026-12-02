import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { createRating, getMyRatings } from "../controllers/ratingController.js";

const router = Router();

router.post("/", protect, requireRole("family"), createRating);
router.get("/me", protect, requireRole("helper"), getMyRatings);

export default router;