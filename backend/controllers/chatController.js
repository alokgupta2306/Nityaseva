import ChatMessage from "../models/ChatMessage.js";
import Engagement from "../models/Engagement.js";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import { checkScheduleConflict } from "../services/scheduleService.js";
import { sendSuccess, sendError } from "../utils/response.js";

const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

const offerToSlot = (offer) => {
  if (!offer?.date || !offer?.startTime) return null;
  const d = new Date(`${offer.date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  const [h, m] = String(offer.startTime).split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  const startMin = h * 60 + m;
  const endMin = Math.min(startMin + (Number(offer.duration) || 60), 23 * 60 + 59);
  const fmt = (t) =>
    `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  return { weekday: WEEKDAYS[d.getUTCDay()], from: fmt(startMin), to: fmt(endMin) };
};

const authorizeEngagementMember = async (user, engagementId) => {
  const engagement = await Engagement.findById(engagementId);
  if (!engagement) return { error: "Engagement not found", status: 404 };

  if (user.role === "family") {
    const family = await FamilyProfile.findOne({ user: user._id });
    if (!family || engagement.family.toString() !== family._id.toString()) {
      return { error: "Forbidden", status: 403 };
    }
  } else if (user.role === "helper") {
    const helper = await HelperProfile.findOne({ user: user._id });
    if (!helper || engagement.helper.toString() !== helper._id.toString()) {
      return { error: "Forbidden", status: 403 };
    }
  } else {
    return { error: "Forbidden", status: 403 };
  }

  return { engagement };
};

export const getMessages = async (req, res, next) => {
  try {
    const auth = await authorizeEngagementMember(req.user, req.params.engagementId);
    if (auth.error) return sendError(res, auth.error, auth.status);

    const messages = await ChatMessage.find({ engagement: req.params.engagementId }).sort({ createdAt: 1 });
    return sendSuccess(res, { messages }, "Messages fetched");
  } catch (err) {
    next(err);
  }
};

export const sendMessageOrOffer = async (req, res, next) => {
  try {
    const auth = await authorizeEngagementMember(req.user, req.params.engagementId);
    if (auth.error) return sendError(res, auth.error, auth.status);

    const { type = "text", text, offer } = req.body;
    if (!["text", "quick", "offer"].includes(type)) {
      return sendError(res, "Invalid message type", 400);
    }

    if (type !== "offer" && text && /\b\d{10}\b/.test(String(text))) {
      return sendError(res, "Sharing phone numbers in chat is not allowed", 400);
    }

    const message = await ChatMessage.create({
      engagement: auth.engagement._id,
      sender: req.user._id,
      type,
      text: text ? String(text).slice(0, 140) : undefined,
      offer:
        type === "offer"
          ? {
              amount: Number(offer?.amount ?? 0),
              date: offer?.date || "",
              startTime: offer?.startTime || "",
              duration: Number(offer?.duration ?? 60),
              status: "pending",
            }
          : undefined,
    });

    const io = req.app.get("io");
    if (io) {
      io.to(`engagement:${auth.engagement._id.toString()}`).emit("chat:message", message);
    }

    return sendSuccess(res, { message }, "Message sent", 201);
  } catch (err) {
    next(err);
  }
};

export const respondToOffer = async (req, res, next) => {
  try {
    const { decision } = req.body; // "accept" | "reject"
    if (!["accept", "reject"].includes(decision)) {
      return sendError(res, "Decision must be accept or reject", 400);
    }

    const message = await ChatMessage.findById(req.params.messageId);
    if (!message || message.type !== "offer") {
      return sendError(res, "Offer message not found", 404);
    }

    const auth = await authorizeEngagementMember(req.user, message.engagement);
    if (auth.error) return sendError(res, auth.error, auth.status);

    if (message.offer.status !== "pending") {
      return sendError(res, `Offer already ${message.offer.status}`, 400);
    }

    if (decision === "accept") {
      const family = await FamilyProfile.findById(auth.engagement.family);
      const slot = offerToSlot(message.offer);
      const conflictCheck = await checkScheduleConflict({
        helperId: auth.engagement.helper,
        newSchedule: slot ? [slot] : [],
        newLocationCoords: family?.homeLocation?.coordinates,
        excludeEngagementId: auth.engagement._id,
      });
      if (conflictCheck.conflict) {
        return sendError(res, conflictCheck.reason, 400);
      }

      message.offer.status = "accepted";
      if (slot) {
        const alreadyExists = (auth.engagement.schedule || []).some(
          (s) => s.weekday === slot.weekday && s.from === slot.from && s.to === slot.to
        );
        if (!alreadyExists) {
          auth.engagement.schedule.push(slot);
        }
      }
      auth.engagement.status = "trial";
      await auth.engagement.save();
    } else {
      message.offer.status = "rejected";
    }

    await message.save();

    const io = req.app.get("io");
    if (io) {
      io.to(`engagement:${auth.engagement._id.toString()}`).emit("chat:message", message);
    }

    return sendSuccess(res, { message, engagement: auth.engagement }, `Offer ${message.offer.status}`);
  } catch (err) {
    next(err);
  }
};