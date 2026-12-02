import cron from "node-cron";
import Visit from "../models/Visit.js";
import Setting from "../models/Setting.js";
import { env } from "../config/env.js";

export const startAutoCloseVisitsJob = (io = null) => {
  cron.schedule("*/10 * * * *", async () => {
    try {
      const setting = await Setting.findOne({ key: "visitAutocloseHours" });
      const hours = setting?.value != null ? Number(setting.value) : env.defaults.visitAutocloseHours;
      const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);

      const openExpired = await Visit.find({
        closedAt: { $exists: false },
        scanAt: { $lte: cutoff },
      });

      for (const visit of openExpired) {
        visit.closedAt = new Date();
        visit.closedBy = "system";
        visit.autoClosed = true;
        await visit.save();

        if (io) {
          io.to("admin").emit("visit:closed", { visitId: visit._id, autoClosed: true });
        }
      }
    } catch (err) {
      console.error("autoCloseVisits cron error:", err.message);
    }
  });
};