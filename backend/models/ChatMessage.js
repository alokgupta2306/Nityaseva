import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    engagement: { type: mongoose.Schema.Types.ObjectId, ref: "Engagement", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["text", "quick", "offer", "system"], default: "text" },
    text: { type: String, trim: true, maxlength: 300 },
    offer: {
      amount: { type: Number, min: 0 },
      date: { type: String, trim: true },
      startTime: { type: String, trim: true },
      duration: { type: Number, min: 1 },
      status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
    },
  },
  { timestamps: true }
);

chatMessageSchema.index({ engagement: 1, createdAt: 1 });

export default mongoose.model("ChatMessage", chatMessageSchema);