import cron from "node-cron";
import Engagement from "../models/Engagement.js";

export const startEndNoticePeriodsJob = () => {
  cron.schedule("*/30 * * * *", async () => {
    try {
      const now = new Date();
      const dueEngagements = await Engagement.find({
        status: { $in: ["trial", "active"] },
        noticeEndsAt: { $lte: now },
      });

      for (const eng of dueEngagements) {
        eng.status = "ended";
        eng.endDate = now;
        eng.qrActive = false;
        await eng.save();
      }
    } catch (err) {
      console.error("endNoticePeriods cron error:", err.message);
    }
  });
};