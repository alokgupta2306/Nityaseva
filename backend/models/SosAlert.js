import mongoose from "mongoose";

const sosAlertSchema = new mongoose.Schema(
  {
    helper: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    engagement: { type: mongoose.Schema.Types.ObjectId, ref: "Engagement" },
    visit: { type: mongoose.Schema.Types.ObjectId, ref: "Visit" },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    addressText: { type: String, trim: true },
    status: {
      type: String,
      enum: ["open", "acknowledged", "resolved"],
      default: "open",
    },
    acknowledgedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    notes: { type: String, trim: true },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

sosAlertSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("SosAlert", sosAlertSchema);