import mongoose from "mongoose";

const visitSchema = new mongoose.Schema(
  {
    engagement: { type: mongoose.Schema.Types.ObjectId, ref: "Engagement", required: true },
    helper: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    family: { type: mongoose.Schema.Types.ObjectId, ref: "FamilyProfile", required: true },
    date: { type: String, required: true, trim: true }, // YYYY-MM-DD in Asia/Kolkata
    scanAt: { type: Date, required: true },
    scanLocation: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
    distanceMeters: { type: Number, required: true },
    closedAt: { type: Date },
    closedBy: { type: String, enum: ["helper", "system", "admin"] },
    autoClosed: { type: Boolean, default: false },
    isTrial: { type: Boolean, default: false },
    valid: { type: Boolean, default: true },
    disputeStatus: {
      type: String,
      enum: ["none", "open", "upheld", "rejected"],
      default: "none",
    },
    failedAttempts: [
      {
        reason: { type: String, trim: true },
        distanceMeters: { type: Number },
        coordinates: { type: [Number] },
        attemptedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

visitSchema.index({ engagement: 1, date: 1 });
visitSchema.index({ helper: 1, date: 1 });
visitSchema.index({ closedAt: 1, autoClosed: 1 });

export default mongoose.model("Visit", visitSchema);