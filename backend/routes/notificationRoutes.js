import { Router } from "express";
import { protect } from "../middleware/auth.js";
import {
  listNotifications,
  markNotificationRead,
} from "../controllers/notificationController.js";

const router = Router();

router.get("/", protect, listNotifications);
router.patch("/:id/read", protect, markNotificationRead);

export default router;