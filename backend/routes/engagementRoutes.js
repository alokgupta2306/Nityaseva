import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  listEngagements,
  getEngagementById,
  getEngagementQr,
  confirmMonthlyPlan,
  endEngagementByFamily,
  leaveEngagementByHelper,
} from "../controllers/engagementController.js";

const router = Router();

router.get("/", protect, requireRole("family", "helper"), listEngagements);
router.get("/:id", protect, requireRole("family", "helper"), getEngagementById);
router.get("/:id/qr", protect, requireRole("family"), getEngagementQr);
router.post("/:id/confirm", protect, requireRole("family"), confirmMonthlyPlan);
router.post("/:id/end", protect, requireRole("family"), endEngagementByFamily);
router.post("/:id/leave", protect, requireRole("helper"), leaveEngagementByHelper);

export default router;