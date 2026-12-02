import cron from "node-cron";
import User from "../models/User.js";
import { purgeFamilyAccount } from "../services/accountService.js";

export const startDeleteScheduledFamiliesJob = () => {
  cron.schedule("0 * * * *", async () => {
    const due = await User.find({ deletionScheduledAt: { $lte: new Date() } }).select("_id");
    for (const u of due) await purgeFamilyAccount(u._id);
  });
};