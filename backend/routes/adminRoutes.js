import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  getAdminStats,
  listVerifications,
  getVerificationDetail,
  reviewVerification,
  deleteVerificationAdmin,
  assistCreateHelper,
  listHelpersAdmin,
  deleteHelperAdmin,
  listFamiliesAdmin,
  scheduleFamilyDeletion,
  cancelFamilyDeletion,
  updateUserStatus,
  listEngagementsAdmin,
  updateEngagementAdmin,
  deleteEngagementAdmin,
  getLiveVisits,
  listVisitsAdmin,
  deleteVisitAdmin,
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
router.delete("/verifications/:id", deleteVerificationAdmin);
router.post("/assist/helper", assistCreateHelper);
router.get("/helpers", listHelpersAdmin);
router.delete("/helpers/:id", deleteHelperAdmin);
router.get("/families", listFamiliesAdmin);
router.delete("/families/:id", scheduleFamilyDeletion);
router.patch("/families/:id/restore", cancelFamilyDeletion);
router.patch("/users/:id/status", updateUserStatus);
router.get("/engagements", listEngagementsAdmin);
router.patch("/engagements/:id", updateEngagementAdmin);
router.delete("/engagements/:id", deleteEngagementAdmin);
router.get("/live", getLiveVisits);
router.get("/visits", listVisitsAdmin);
router.delete("/visits/:id", deleteVisitAdmin);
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