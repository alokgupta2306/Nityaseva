import mongoose from "mongoose";
import { SKILLS } from "../utils/constants.js";

const familyProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true, trim: true },
    society: { type: String, trim: true },
    building: { type: String, trim: true },
    flat: { type: String, trim: true },
    addressText: { type: String, required: true, trim: true },
    homeLocation: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    tasks: [{ type: String, enum: SKILLS }],
    preferredWindow: {
      from: { type: String, trim: true },
      to: { type: String, trim: true },
    },
    daysPerWeek: { type: Number, min: 1, max: 7 },
    budgetMonthly: { type: Number, min: 0 },
    photo: { type: String, trim: true },
  },
  { timestamps: true }
);

familyProfileSchema.index({ homeLocation: "2dsphere" });

export default mongoose.model("FamilyProfile", familyProfileSchema);