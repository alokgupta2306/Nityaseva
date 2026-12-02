import mongoose from "mongoose";
import { env } from "../config/env.js";

const locationPingSchema = new mongoose.Schema(
  {
    visit: { type: mongoose.Schema.Types.ObjectId, ref: "Visit", required: true },
    helper: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    accuracy: { type: Number },
    createdAt: {
      type: Date,
      default: Date.now,
      expires: env.defaults.locationRetentionDays * 24 * 60 * 60,
    },
  },
  { timestamps: false }
);

locationPingSchema.index({ visit: 1, createdAt: -1 });

export default mongoose.model("LocationPing", locationPingSchema);