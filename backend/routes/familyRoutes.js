import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import { upsertFamilyProfile, getMyFamilyProfile } from "../controllers/familyController.js";

const router = Router();

router.put("/profile", protect, requireRole("family"), upsertFamilyProfile);
router.get("/profile", protect, requireRole("family"), getMyFamilyProfile);

export default router;