import mongoose from "mongoose";
import { REQUEST_STATUS, SKILLS } from "../utils/constants.js";

const selectRequestSchema = new mongoose.Schema(
  {
    family: { type: mongoose.Schema.Types.ObjectId, ref: "FamilyProfile", required: true },
    helper: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    status: {
      type: String,
      enum: Object.values(REQUEST_STATUS),
      default: REQUEST_STATUS.SENT,
    },
    messagePreset: { type: String, trim: true },
    tasksRequested: [{ type: String, enum: SKILLS }],
    offeredPay: { type: Number, min: 0 },
    respondedAt: { type: Date },
  },
  { timestamps: true }
);

selectRequestSchema.index({ family: 1, helper: 1, status: 1 });
selectRequestSchema.index({ helper: 1, status: 1 });

export default mongoose.model("SelectRequest", selectRequestSchema);