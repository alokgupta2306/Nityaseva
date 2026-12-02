import mongoose from "mongoose";

const otpCodeSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true, trim: true, index: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    attempts: { type: Number, default: 0 },
    purpose: { type: String, default: "phone_verify" },
  },
  { timestamps: true }
);

export default mongoose.model("OtpCode", otpCodeSchema);