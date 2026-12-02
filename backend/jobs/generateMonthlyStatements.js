import cron from "node-cron";
import Engagement from "../models/Engagement.js";
import { generateOrRefreshStatement } from "../services/statementService.js";

export const startMonthlyStatementsJob = () => {
  // Runs at 23:30 on the 28th-31st of every month
  cron.schedule("30 23 28-31 * *", async () => {
    try {
      const now = new Date();
      const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
      const engagements = await Engagement.find({ status: { $in: ["trial", "active"] } });

      for (const eng of engagements) {
        await generateOrRefreshStatement({ engagement: eng, month: monthStr });
      }
    } catch (err) {
      console.error("generateMonthlyStatements cron error:", err.message);
    }
  });
};