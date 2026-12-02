import crypto from "crypto";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import SelectRequest from "../models/SelectRequest.js";
import Engagement from "../models/Engagement.js";
import User from "../models/User.js";
import { createNotification } from "../services/notificationService.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const createSelectRequest = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findOne({ user: req.user._id });
    if (!family) return sendError(res, "Complete your family profile first", 400);

    const { helperId, tasksRequested, offeredPay, messagePreset } = req.body;
    const helper = await HelperProfile.findById(helperId);
    if (!helper || helper.verificationStatus !== "approved") {
      return sendError(res, "Helper is not available", 404);
    }

    const existingSent = await SelectRequest.findOne({
      family: family._id,
      helper: helper._id,
      status: "sent",
    });
    if (existingSent) {
      return sendError(res, "You already have a pending request with this helper", 400);
    }

    const request = await SelectRequest.create({
      family: family._id,
      helper: helper._id,
      tasksRequested: Array.isArray(tasksRequested) && tasksRequested.length ? tasksRequested : family.tasks,
      offeredPay: offeredPay ?? helper.expectedMonthlyPay,
      messagePreset,
      status: "sent",
    });

    const helperUser = await User.findById(helper.user);
    if (helperUser) {
      await createNotification({
        io: req.app.get("io"),
        userId: helperUser._id,
        type: "REQUEST_NEW",
        language: helperUser.language,
        link: "/helper/requests",
      });
    }

    return sendSuccess(res, { request }, "Select request sent", 201);
  } catch (err) {
    next(err);
  }
};

export const listRequests = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === "family") {
      const family = await FamilyProfile.findOne({ user: req.user._id });
      if (!family) return sendSuccess(res, { requests: [] }, "No family profile");
      filter = { family: family._id };
    } else if (req.user.role === "helper") {
      const helper = await HelperProfile.findOne({ user: req.user._id });
      if (!helper) return sendSuccess(res, { requests: [] }, "No helper profile");
      filter = { helper: helper._id };
    }

    const requests = await SelectRequest.find(filter)
      .populate("family", "name society building flat addressText tasks budgetMonthly")
      .populate("helper", "name skills expectedMonthlyPay ratingAvg badges")
      .sort({ createdAt: -1 });

    return sendSuccess(res, { requests }, "Requests fetched");
  } catch (err) {
    next(err);
  }
};

export const respondToRequest = async (req, res, next) => {
  try {
    const { decision } = req.body; // "accept" | "decline"
    if (!["accept", "decline"].includes(decision)) {
      return sendError(res, "Decision must be accept or decline", 400);
    }

    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendError(res, "Helper profile not found", 404);

    const request = await SelectRequest.findOne({ _id: req.params.id, helper: helper._id });
    if (!request) return sendError(res, "Request not found", 404);
    if (request.status !== "sent") {
      return sendError(res, `Request already ${request.status}`, 400);
    }

    request.status = decision === "accept" ? "accepted" : "declined";
    request.respondedAt = new Date();
    await request.save();

    let engagement = null;
    if (decision === "accept") {
      engagement = await Engagement.create({
        family: request.family,
        helper: helper._id,
        status: "trial",
        qrToken: crypto.randomBytes(24).toString("hex"),
        qrActive: true,
        monthlyFee: request.offeredPay || helper.expectedMonthlyPay || 0,
        tasks: request.tasksRequested,
        startDate: new Date(),
      });
    }

    const family = await FamilyProfile.findById(request.family).populate("user");
    if (family?.user) {
      await createNotification({
        io: req.app.get("io"),
        userId: family.user._id,
        type: "REQUEST_RESPONDED",
        language: family.user.language,
        link: engagement ? `/family/chat/${engagement._id}` : "/family/requests",
      });
    }

    return sendSuccess(res, { request, engagement }, `Request ${request.status}`);
  } catch (err) {
    next(err);
  }
};