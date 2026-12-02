import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  scanQrVisit,
  pingVisitLocation,
  completeVisit,
  listVisits,
} from "../controllers/visitController.js";
import { raiseVisitDispute } from "../controllers/disputeController.js";

const router = Router();

router.post("/scan", protect, requireRole("helper"), scanQrVisit);
router.post("/:id/ping", protect, requireRole("helper"), pingVisitLocation);
router.post("/:id/done", protect, requireRole("helper"), completeVisit);
router.get("/", protect, requireRole("family", "helper"), listVisits);
router.post("/:id/dispute", protect, requireRole("family"), raiseVisitDispute);

export default router;