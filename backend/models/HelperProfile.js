import mongoose from "mongoose";
import { SKILLS, LANGUAGES } from "../utils/constants.js";

const helperProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true },
    photoUrl: { type: String, trim: true },
    bio: { type: String, trim: true, maxlength: 500 },
    skills: [{ type: String, enum: SKILLS }],
    languages: [{ type: String, enum: LANGUAGES }],
    availableHours: [
      {
        day: { type: String, trim: true },
        from: { type: String, trim: true },
        to: { type: String, trim: true },
      },
    ],
    workAreaLocation: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    travelRadiusKm: { type: Number, default: 3, min: 0.5, max: 25 },
    expectedMonthlyPay: { type: Number, min: 0 },
    verificationStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },
    badges: {
      idChecked: { type: Boolean, default: false },
      vouched: { type: Boolean, default: false },
    },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    phoneIsRelatives: { type: Boolean, default: false },
    assistedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

helperProfileSchema.index({ workAreaLocation: "2dsphere" });
helperProfileSchema.index({ verificationStatus: 1, skills: 1 });

export default mongoose.model("HelperProfile", helperProfileSchema);