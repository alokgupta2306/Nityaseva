import mongoose from "mongoose";

const paymentRecordSchema = new mongoose.Schema(
  {
    statement: { type: mongoose.Schema.Types.ObjectId, ref: "MonthlyStatement", required: true },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    method: { type: String, enum: ["cash", "upi"], required: true },
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ["payment", "tip"], default: "payment" },
    recordedAt: { type: Date, default: Date.now },
    note: { type: String, trim: true },
  },
  { timestamps: true }
);

paymentRecordSchema.index({ statement: 1, recordedAt: -1 });

export default mongoose.model("PaymentRecord", paymentRecordSchema);