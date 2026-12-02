import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  listStatements,
  getStatementDetail,
  recordPaymentOrTip,
} from "../controllers/statementController.js";

const router = Router();

router.get("/", protect, requireRole("family", "helper"), listStatements);
router.get("/:id", protect, requireRole("family", "helper"), getStatementDetail);
router.post("/:id/payments", protect, requireRole("helper"), recordPaymentOrTip);

export default router;