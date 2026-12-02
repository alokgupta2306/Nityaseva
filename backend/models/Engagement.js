import mongoose from "mongoose";
import { ENGAGEMENT_STATUS, SKILLS } from "../utils/constants.js";

const engagementSchema = new mongoose.Schema(
  {
    family: { type: mongoose.Schema.Types.ObjectId, ref: "FamilyProfile", required: true },
    helper: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    status: {
      type: String,
      enum: Object.values(ENGAGEMENT_STATUS),
      default: ENGAGEMENT_STATUS.TRIAL,
    },
    qrToken: { type: String, required: true, unique: true },
    qrActive: { type: Boolean, default: true },
    monthlyFee: { type: Number, default: 0, min: 0 },
    tasks: [{ type: String, enum: SKILLS }],
    schedule: [
      {
        weekday: { type: String, trim: true },
        from: { type: String, trim: true },
        to: { type: String, trim: true },
      },
    ],
    startDate: { type: Date },
    endDate: { type: Date },
    endedBy: { type: String, enum: ["family", "helper", "admin"] },
    endReason: { type: String, trim: true },
    noticeStartedAt: { type: Date },
    noticeEndsAt: { type: Date },
  },
  { timestamps: true }
);

engagementSchema.index({ family: 1, status: 1 });
engagementSchema.index({ helper: 1, status: 1 });

export default mongoose.model("Engagement", engagementSchema);