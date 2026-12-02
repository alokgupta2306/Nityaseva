import mongoose from "mongoose";

const disputeSchema = new mongoose.Schema(
  {
    targetType: { type: String, enum: ["visit", "statement", "payment"], required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    status: { type: String, enum: ["open", "upheld", "rejected"], default: "open" },
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    decisionNotes: { type: String, trim: true },
    decidedAt: { type: Date },
  },
  { timestamps: true }
);

disputeSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model("Dispute", disputeSchema);