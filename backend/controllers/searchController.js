import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import Engagement from "../models/Engagement.js";
import { distanceInMeters } from "../services/geoService.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const getNearbyHelpers = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findOne({ user: req.user._id });
    if (!family?.homeLocation?.coordinates) {
      return sendError(res, "Set your family home location first", 400);
    }

    const { skill, maxDistance, maxPrice, language } = req.query;
    const maxMeters = maxDistance ? Number(maxDistance) * 1000 : 5000;

    const query = {
      verificationStatus: "approved",
      "badges.idChecked": true,
      workAreaLocation: {
        $near: {
          $geometry: { type: "Point", coordinates: family.homeLocation.coordinates },
          $maxDistance: maxMeters,
        },
      },
    };

    if (skill) query.skills = skill;
    if (language) query.languages = language;
    if (maxPrice) query.expectedMonthlyPay = { $lte: Number(maxPrice) };

    const helpers = await HelperProfile.find(query).limit(30);

    const enriched = await Promise.all(
      helpers.map(async (h) => {
        const distMeters = distanceInMeters(
          family.homeLocation.coordinates,
          h.workAreaLocation.coordinates
        );
        const nearbyEngagements = await Engagement.find({
          helper: h._id,
          status: { $in: ["trial", "active"] },
        }).populate("family", "society");

        const societies = [
          ...new Set(nearbyEngagements.map((e) => e.family?.society).filter(Boolean)),
        ];

        return {
          _id: h._id,
          name: h.name,
          photoUrl: h.photoUrl,
          bio: h.bio,
          skills: h.skills,
          languages: h.languages,
          availableHours: h.availableHours,
          travelRadiusKm: h.travelRadiusKm,
          expectedMonthlyPay: h.expectedMonthlyPay,
          badges: h.badges,
          ratingAvg: h.ratingAvg,
          ratingCount: h.ratingCount,
          distanceMeters: distMeters,
          nearbyHomesCount: nearbyEngagements.length,
          nearbySocietyHint: societies[0] || null,
        };
      })
    );

    enriched.sort((a, b) => a.distanceMeters - b.distanceMeters || b.ratingAvg - a.ratingAvg);

    return sendSuccess(res, { helpers: enriched }, "Nearby helpers fetched");
  } catch (err) {
    next(err);
  }
};

export const getHelperDetails = async (req, res, next) => {
  try {
    const helper = await HelperProfile.findById(req.params.id);
    if (!helper || helper.verificationStatus !== "approved") {
      return sendError(res, "Helper not found or not available", 404);
    }

    const family = await FamilyProfile.findOne({ user: req.user._id });
    const distanceMeters = family?.homeLocation?.coordinates
      ? distanceInMeters(family.homeLocation.coordinates, helper.workAreaLocation.coordinates)
      : null;

    const activeHomes = await Engagement.find({
      helper: helper._id,
      status: { $in: ["trial", "active"] },
    }).populate("family", "society");

    const societies = [...new Set(activeHomes.map((e) => e.family?.society).filter(Boolean))];

    return sendSuccess(
      res,
      {
        helper: {
          _id: helper._id,
          name: helper.name,
          photoUrl: helper.photoUrl,
          bio: helper.bio,
          skills: helper.skills,
          languages: helper.languages,
          availableHours: helper.availableHours,
          travelRadiusKm: helper.travelRadiusKm,
          expectedMonthlyPay: helper.expectedMonthlyPay,
          badges: helper.badges,
          ratingAvg: helper.ratingAvg,
          ratingCount: helper.ratingCount,
          distanceMeters,
          nearbyHomesCount: activeHomes.length,
          nearbySocieties: societies,
        },
      },
      "Helper details fetched"
    );
  } catch (err) {
    next(err);
  }
};