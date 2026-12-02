import mongoose from "mongoose";

const verificationSchema = new mongoose.Schema(
  {
    helper: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    idType: { type: String, required: true, trim: true },
    idPhotoRef: { type: String, required: true, trim: true },
    selfieRef: { type: String, required: true, trim: true },
    otpVerifiedAt: { type: Date },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: { type: Date },
    rejectReason: { type: String, trim: true },
    consentTextVersion: { type: String, trim: true },
    deleteAfter: { type: Date },
  },
  { timestamps: true }
);

verificationSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("Verification", verificationSchema);