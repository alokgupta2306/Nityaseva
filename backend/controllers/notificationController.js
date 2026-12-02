import Notification from "../models/Notification.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const listNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    return sendSuccess(res, { notifications }, "Notifications fetched");
  } catch (err) {
    next(err);
  }
};

export const markNotificationRead = async (req, res, next) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notif) return sendError(res, "Notification not found", 404);
    return sendSuccess(res, { notification: notif }, "Marked as read");
  } catch (err) {
    next(err);
  }
};