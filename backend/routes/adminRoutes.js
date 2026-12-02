import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  getAdminStats,
  listVerifications,
  getVerificationDetail,
  reviewVerification,
  assistCreateHelper,
  listHelpersAdmin,
  listFamiliesAdmin,
  updateUserStatus,
  listEngagementsAdmin,
  updateEngagementAdmin,
  getLiveVisits,
  listVisitsAdmin,
  listSosAlerts,
  updateSosAlert,
  listDisputesAdmin,
  decideDispute,
  listStatementsAdmin,
  listPaymentsAdmin,
  hideRatingComment,
  broadcastNotification,
  getSettings,
  updateSettings,
  listAuditLogs,
  purgeHelperDocuments,
} from "../controllers/adminController.js";

const router = Router();

router.use(protect, requireRole("admin"));

router.get("/stats", getAdminStats);
router.get("/verifications", listVerifications);
router.get("/verifications/:id", getVerificationDetail);
router.patch("/verifications/:id", reviewVerification);
router.post("/assist/helper", assistCreateHelper);
router.get("/helpers", listHelpersAdmin);
router.get("/families", listFamiliesAdmin);
router.patch("/users/:id/status", updateUserStatus);
router.get("/engagements", listEngagementsAdmin);
router.patch("/engagements/:id", updateEngagementAdmin);
router.get("/live", getLiveVisits);
router.get("/visits", listVisitsAdmin);
router.get("/sos", listSosAlerts);
router.patch("/sos/:id", updateSosAlert);
router.get("/disputes", listDisputesAdmin);
router.patch("/disputes/:id", decideDispute);
router.get("/statements", listStatementsAdmin);
router.get("/payments", listPaymentsAdmin);
router.patch("/ratings/:id/hide", hideRatingComment);
router.post("/broadcast", broadcastNotification);
router.get("/settings", getSettings);
router.put("/settings", updateSettings);
router.get("/audit", listAuditLogs);
router.delete("/helpers/:helperId/documents", purgeHelperDocuments);

export default router;