import Engagement from "../models/Engagement.js";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import MonthlyStatement from "../models/MonthlyStatement.js";
import PaymentRecord from "../models/PaymentRecord.js";
import { generateOrRefreshStatement, recalculateStatement } from "../services/statementService.js";
import { sendSuccess, sendError } from "../utils/response.js";

const getCurrentMonthStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
};

export const listStatements = async (req, res, next) => {
  try {
    let engagementIds = [];
    if (req.user.role === "family") {
      const family = await FamilyProfile.findOne({ user: req.user._id });
      if (!family) return sendSuccess(res, { statements: [] }, "No family profile");
      const engs = await Engagement.find({ family: family._id }).select("_id");
      engagementIds = engs.map((e) => e._id);
    } else if (req.user.role === "helper") {
      const helper = await HelperProfile.findOne({ user: req.user._id });
      if (!helper) return sendSuccess(res, { statements: [] }, "No helper profile");
      const engs = await Engagement.find({ helper: helper._id }).select("_id");
      engagementIds = engs.map((e) => e._id);
    }

    const statements = await MonthlyStatement.find({ engagement: { $in: engagementIds } })
      .populate({
        path: "engagement",
        populate: [
          { path: "family", select: "name society building flat" },
          { path: "helper", select: "name skills" },
        ],
      })
      .sort({ month: -1, createdAt: -1 });

    return sendSuccess(res, { statements }, "Statements fetched");
  } catch (err) {
    next(err);
  }
};

export const getStatementDetail = async (req, res, next) => {
  try {
    let statement = await MonthlyStatement.findById(req.params.id).populate("engagement");
    if (!statement) return sendError(res, "Statement not found", 404);

    statement = await generateOrRefreshStatement({
      engagement: statement.engagement,
      month: statement.month || getCurrentMonthStr(),
    });

    const payments = await PaymentRecord.find({ statement: statement._id }).sort({ recordedAt: -1 });
    return sendSuccess(res, { statement, payments }, "Statement detail fetched");
  } catch (err) {
    next(err);
  }
};

export const recordPaymentOrTip = async (req, res, next) => {
  try {
    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendError(res, "Helper profile not found", 404);

    const statement = await MonthlyStatement.findById(req.params.id).populate("engagement");
    if (!statement) return sendError(res, "Statement not found", 404);
    if (statement.engagement.helper.toString() !== helper._id.toString()) {
      return sendError(res, "Not authorized for this statement", 403);
    }

    const { method, amount, type = "payment", note } = req.body;
    if (!["cash", "upi"].includes(method)) {
      return sendError(res, "Method must be cash or upi", 400);
    }
    if (!["payment", "tip"].includes(type)) {
      return sendError(res, "Type must be payment or tip", 400);
    }
    if (Number(amount) <= 0) {
      return sendError(res, "Amount must be greater than 0", 400);
    }

    const paymentRecord = await PaymentRecord.create({
      statement: statement._id,
      recordedBy: helper._id,
      method,
      amount: Number(amount),
      type,
      note,
    });

    const updatedStatement = await recalculateStatement(statement._id);
    return sendSuccess(res, { paymentRecord, statement: updatedStatement }, "Payment recorded", 201);
  } catch (err) {
    next(err);
  }
};