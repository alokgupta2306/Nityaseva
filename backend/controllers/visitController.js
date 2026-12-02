import Engagement from "../models/Engagement.js";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import Visit from "../models/Visit.js";
import LocationPing from "../models/LocationPing.js";
import Setting from "../models/Setting.js";
import { env } from "../config/env.js";
import { distanceInMeters } from "../services/geoService.js";
import { sendSuccess, sendError } from "../utils/response.js";

const getRadiusMeters = async () => {
  const setting = await Setting.findOne({ key: "qrRadiusMeters" });
  return setting?.value != null ? Number(setting.value) : env.defaults.qrRadiusMeters;
};

const getKolkataDateStr = (date = new Date()) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

export const scanQrVisit = async (req, res, next) => {
  try {
    const { qrToken, latitude, longitude, accuracy } = req.body;
    if (!qrToken || latitude == null || longitude == null) {
      return sendError(res, "qrToken, latitude, and longitude are required", 400);
    }

    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendError(res, "Helper profile not found", 404);

    const engagement = await Engagement.findOne({ qrToken }).populate("family");
    if (!engagement) {
      return sendError(res, "Invalid QR token", 404);
    }
    if (!engagement.qrActive || !["trial", "active"].includes(engagement.status)) {
      return sendError(res, "QR inactive or engagement ended", 400);
    }
    if (engagement.helper.toString() !== helper._id.toString()) {
      return sendError(res, "You are not the assigned helper for this QR", 403);
    }

    const familyCoords = engagement.family?.homeLocation?.coordinates;
    if (!familyCoords || familyCoords.length !== 2) {
      return sendError(res, "Family home location not configured", 400);
    }

    const helperCoords = [Number(longitude), Number(latitude)];
    const distMeters = distanceInMeters(helperCoords, familyCoords);
    const maxRadius = await getRadiusMeters();
    const dateStr = getKolkataDateStr();

    const existingOpen = await Visit.findOne({
      engagement: engagement._id,
      date: dateStr,
      closedAt: { $exists: false },
    });
    if (existingOpen) {
      return sendError(res, "An active visit is already open for today", 400);
    }

    if (distMeters > maxRadius) {
      let failedVisit = await Visit.findOne({ engagement: engagement._id, date: dateStr }).sort({ createdAt: -1 });
      if (!failedVisit) {
        failedVisit = await Visit.create({
          engagement: engagement._id,
          helper: helper._id,
          family: engagement.family._id,
          date: dateStr,
          scanAt: new Date(),
          scanLocation: { type: "Point", coordinates: helperCoords },
          distanceMeters: distMeters,
          closedAt: new Date(),
          closedBy: "system",
          isTrial: engagement.status === "trial",
          valid: false,
          failedAttempts: [{ reason: "Too far from home", distanceMeters: distMeters, coordinates: helperCoords }],
        });
      } else {
        failedVisit.failedAttempts.push({
          reason: "Too far from home",
          distanceMeters: distMeters,
          coordinates: helperCoords,
        });
        await failedVisit.save();
      }

      return sendError(
        res,
        `Too far from home (${distMeters}m away; allowed radius is ${maxRadius}m)`,
        400,
        { distanceMeters: distMeters, maxRadius }
      );
    }

    const visit = await Visit.create({
      engagement: engagement._id,
      helper: helper._id,
      family: engagement.family._id,
      date: dateStr,
      scanAt: new Date(),
      scanLocation: { type: "Point", coordinates: helperCoords },
      distanceMeters: distMeters,
      isTrial: engagement.status === "trial",
      valid: true,
    });

    await LocationPing.create({
      visit: visit._id,
      helper: helper._id,
      location: { type: "Point", coordinates: helperCoords },
      accuracy: accuracy != null ? Number(accuracy) : undefined,
    });

    const io = req.app.get("io");
    if (io) {
      io.to("admin").emit("visit:started", { visitId: visit._id, helperId: helper._id, date: dateStr });
    }

    return sendSuccess(res, { visit, distanceMeters: distMeters }, "Check-in verified", 201);
  } catch (err) {
    next(err);
  }
};

export const pingVisitLocation = async (req, res, next) => {
  try {
    const { latitude, longitude, accuracy } = req.body;
    if (latitude == null || longitude == null) {
      return sendError(res, "latitude and longitude are required", 400);
    }

    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendError(res, "Helper profile not found", 404);

    const visit = await Visit.findOne({ _id: req.params.id, helper: helper._id });
    if (!visit) return sendError(res, "Visit not found", 404);
    if (visit.closedAt) return sendError(res, "Visit is already closed", 400);

    const coords = [Number(longitude), Number(latitude)];
    const ping = await LocationPing.create({
      visit: visit._id,
      helper: helper._id,
      location: { type: "Point", coordinates: coords },
      accuracy: accuracy != null ? Number(accuracy) : undefined,
    });

    const io = req.app.get("io");
    if (io) {
      io.to("admin").emit("location:ping", {
        visitId: visit._id,
        helperId: helper._id,
        coordinates: coords,
        at: ping.createdAt,
      });
    }

    return sendSuccess(res, { ping }, "Location ping recorded");
  } catch (err) {
    next(err);
  }
};

export const completeVisit = async (req, res, next) => {
  try {
    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendError(res, "Helper profile not found", 404);

    const visit = await Visit.findOne({ _id: req.params.id, helper: helper._id });
    if (!visit) return sendError(res, "Visit not found", 404);
    if (visit.closedAt) return sendError(res, "Visit is already closed", 400);

    visit.closedAt = new Date();
    visit.closedBy = "helper";
    await visit.save();

    const io = req.app.get("io");
    if (io) {
      io.to("admin").emit("visit:closed", { visitId: visit._id, helperId: helper._id });
    }

    return sendSuccess(res, { visit }, "Work done recorded");
  } catch (err) {
    next(err);
  }
};

export const listVisits = async (req, res, next) => {
  try {
    const { engagementId, date } = req.query;
    const query = {};
    if (engagementId) query.engagement = engagementId;
    if (date) query.date = date;

    if (req.user.role === "family") {
      const family = await FamilyProfile.findOne({ user: req.user._id });
      if (!family) return sendSuccess(res, { visits: [] }, "No family profile");
      query.family = family._id;
    } else if (req.user.role === "helper") {
      const helper = await HelperProfile.findOne({ user: req.user._id });
      if (!helper) return sendSuccess(res, { visits: [] }, "No helper profile");
      query.helper = helper._id;
    }

    const visits = await Visit.find(query).sort({ scanAt: -1 });
    return sendSuccess(res, { visits }, "Visits fetched");
  } catch (err) {
    next(err);
  }
};