import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  createSelectRequest,
  listRequests,
  respondToRequest,
} from "../controllers/requestController.js";

const router = Router();

router.post("/", protect, requireRole("family"), createSelectRequest);
router.get("/", protect, requireRole("family", "helper"), listRequests);
router.patch("/:id/respond", protect, requireRole("helper"), respondToRequest);

export default router;