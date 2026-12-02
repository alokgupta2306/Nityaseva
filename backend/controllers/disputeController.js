import Visit from "../models/Visit.js";
import Dispute from "../models/Dispute.js";
import { env } from "../config/env.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const raiseVisitDispute = async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason || !String(reason).trim()) {
      return sendError(res, "Dispute reason is required", 400);
    }

    const visit = await Visit.findById(req.params.id);
    if (!visit) return sendError(res, "Visit not found", 404);

    const baseTime = visit.closedAt || visit.scanAt || visit.createdAt;
    const hoursElapsed = (Date.now() - new Date(baseTime).getTime()) / (1000 * 60 * 60);
    if (hoursElapsed > env.defaults.disputeWindowHours) {
      return sendError(
        res,
        `Dispute window (${env.defaults.disputeWindowHours} hours) has passed`,
        400
      );
    }

    const dispute = await Dispute.create({
      targetType: "visit",
      targetId: visit._id,
      raisedBy: req.user._id,
      reason: String(reason).trim(),
      status: "open",
    });

    visit.disputeStatus = "open";
    await visit.save();

    return sendSuccess(res, { dispute }, "Dispute raised for admin review", 201);
  } catch (err) {
    next(err);
  }
};