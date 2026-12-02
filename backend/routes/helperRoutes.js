import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { upsertHelperProfile, getMyHelperProfile } from "../controllers/helperController.js";

const router = Router();

router.put("/profile", protect, requireRole("helper"), upsertHelperProfile);
router.get("/profile", protect, requireRole("helper"), getMyHelperProfile);

export default router;