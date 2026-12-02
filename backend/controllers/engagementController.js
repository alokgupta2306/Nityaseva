import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import Engagement from "../models/Engagement.js";
import { env } from "../config/env.js";
import { sendSuccess, sendError } from "../utils/response.js";

const getUserRoleProfile = async (user) => {
  if (user.role === "family") return { role: "family", profile: await FamilyProfile.findOne({ user: user._id }) };
  if (user.role === "helper") return { role: "helper", profile: await HelperProfile.findOne({ user: user._id }) };
  return { role: user.role, profile: null };
};

const hideQrForNonFamily = (engagement, role) => {
  const obj = engagement.toObject();
  if (role !== "family") delete obj.qrToken;
  return obj;
};

export const listEngagements = async (req, res, next) => {
  try {
    const { role, profile } = await getUserRoleProfile(req.user);
    if (!profile) return sendSuccess(res, { engagements: [] }, "No profile found");

    const query = role === "family" ? { family: profile._id } : { helper: profile._id };
    const engagements = await Engagement.find(query)
      .populate("family", "name society building flat addressText")
      .populate("helper", "name skills photoUrl ratingAvg")
      .sort({ updatedAt: -1 });

    return sendSuccess(
      res,
      { engagements: engagements.map((e) => hideQrForNonFamily(e, role)) },
      "Engagements fetched"
    );
  } catch (err) {
    next(err);
  }
};

export const getEngagementById = async (req, res, next) => {
  try {
    const engagement = await Engagement.findById(req.params.id)
      .populate("family", "name society building flat addressText")
      .populate("helper", "name skills photoUrl ratingAvg");
    if (!engagement) return sendError(res, "Engagement not found", 404);

    const { role, profile } = await getUserRoleProfile(req.user);
    const isOwner =
      (role === "family" && profile && engagement.family._id.toString() === profile._id.toString()) ||
      (role === "helper" && profile && engagement.helper._id.toString() === profile._id.toString()) ||
      role === "admin";

    if (!isOwner) return sendError(res, "Not authorized for this engagement", 403);
    return sendSuccess(res, { engagement: hideQrForNonFamily(engagement, role) }, "Engagement fetched");
  } catch (err) {
    next(err);
  }
};

export const getEngagementQr = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findOne({ user: req.user._id });
    if (!family) return sendError(res, "Family profile not found", 404);

    const engagement = await Engagement.findOne({ _id: req.params.id, family: family._id });
    if (!engagement) return sendError(res, "Engagement not found", 404);
    if (!engagement.qrActive || !["trial", "active"].includes(engagement.status)) {
      return sendError(res, "QR code is inactive for this engagement", 400);
    }

    return sendSuccess(
      res,
      { engagementId: engagement._id, qrToken: engagement.qrToken, qrActive: engagement.qrActive },
      "QR token fetched"
    );
  } catch (err) {
    next(err);
  }
};

export const confirmMonthlyPlan = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findOne({ user: req.user._id });
    if (!family) return sendError(res, "Family profile not found", 404);

    const engagement = await Engagement.findOne({ _id: req.params.id, family: family._id });
    if (!engagement) return sendError(res, "Engagement not found", 404);

    if (req.body.monthlyFee != null) engagement.monthlyFee = Number(req.body.monthlyFee);
    if (Array.isArray(req.body.schedule) && req.body.schedule.length) engagement.schedule = req.body.schedule;
    engagement.status = "active";
    engagement.startDate = new Date();
    await engagement.save();

    return sendSuccess(res, { engagement }, "Monthly plan confirmed");
  } catch (err) {
    next(err);
  }
};

export const endEngagementByFamily = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findOne({ user: req.user._id });
    if (!family) return sendError(res, "Family profile not found", 404);

    const engagement = await Engagement.findOne({ _id: req.params.id, family: family._id });
    if (!engagement) return sendError(res, "Engagement not found", 404);

    const { reason, immediate } = req.body;
    const now = new Date();
    engagement.endedBy = "family";
    engagement.endReason = reason || "Ended by family";

    if (immediate) {
      engagement.status = "ended";
      engagement.endDate = now;
      engagement.qrActive = false;
    } else {
      const noticeDays = env.defaults.noticeDays;
      engagement.noticeStartedAt = now;
      engagement.noticeEndsAt = new Date(now.getTime() + noticeDays * 24 * 60 * 60 * 1000);
    }

    await engagement.save();
    return sendSuccess(res, { engagement }, "End/notice updated");
  } catch (err) {
    next(err);
  }
};

export const leaveEngagementByHelper = async (req, res, next) => {
  try {
    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendError(res, "Helper profile not found", 404);

    const engagement = await Engagement.findOne({ _id: req.params.id, helper: helper._id });
    if (!engagement) return sendError(res, "Engagement not found", 404);

    engagement.status = "ended";
    engagement.endedBy = "helper";
    engagement.endReason = req.body.reason || "Left work";
    engagement.endDate = new Date();
    engagement.qrActive = false;
    await engagement.save();

    return sendSuccess(res, { engagement }, "Engagement ended by helper");
  } catch (err) {
    next(err);
  }
};