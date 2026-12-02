import mongoose from "mongoose";
import { STATEMENT_STATUS } from "../utils/constants.js";

const monthlyStatementSchema = new mongoose.Schema(
  {
    engagement: { type: mongoose.Schema.Types.ObjectId, ref: "Engagement", required: true },
    month: { type: String, required: true, trim: true }, // YYYY-MM
    validDays: { type: Number, default: 0 },
    scheduledDays: { type: Number, default: 0 },
    dailyRate: { type: Number, default: 0 },
    totalDue: { type: Number, default: 0 },
    totalPaid: { type: Number, default: 0 },
    pending: { type: Number, default: 0 },
    status: {
      type: String,
      enum: Object.values(STATEMENT_STATUS),
      default: STATEMENT_STATUS.OPEN,
    },
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

monthlyStatementSchema.index({ engagement: 1, month: 1 }, { unique: true });

export default mongoose.model("MonthlyStatement", monthlyStatementSchema);