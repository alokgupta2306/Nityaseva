import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { requireRole } from "../middleware/requireRole.js";
import {
  getMessages,
  sendMessageOrOffer,
  respondToOffer,
} from "../controllers/chatController.js";

const router = Router();

router.use(protect, requireRole("family", "helper"));

router.get("/:engagementId", getMessages);
router.post("/:engagementId", sendMessageOrOffer);
router.patch("/offers/:messageId", respondToOffer);

export default router;