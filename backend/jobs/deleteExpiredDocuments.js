import cron from "node-cron";
import Verification from "../models/Verification.js";
import { deletePrivateImage } from "../services/storageService.js";

export const startDeleteExpiredDocumentsJob = () => {
  cron.schedule("0 2 * * *", async () => {
    try {
      const expired = await Verification.find({
        deleteAfter: { $lte: new Date() },
        idPhotoRef: { $nin: [null, "", "deleted"] },
      });

      for (const v of expired) {
        await deletePrivateImage(v.idPhotoRef);
        await deletePrivateImage(v.selfieRef);
        v.idPhotoRef = "deleted";
        v.selfieRef = "deleted";
        await v.save();
      }
    } catch (err) {
      console.error("deleteExpiredDocuments cron error:", err.message);
    }
  });
};