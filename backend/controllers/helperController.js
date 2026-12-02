import HelperProfile from "../models/HelperProfile.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const upsertHelperProfile = async (req, res, next) => {
  try {
    const { name, bio, skills, languages, availableHours, workAreaLocation, travelRadiusKm, expectedMonthlyPay, phoneIsRelatives, photoUrl } = req.body;
    if (!name || !workAreaLocation?.coordinates || workAreaLocation.coordinates.length !== 2) {
      return sendError(res, "Name and workAreaLocation [lng, lat] are required", 400);
    }

    const profile = await HelperProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        name,
        bio,
        skills: Array.isArray(skills) ? skills : [],
        languages: Array.isArray(languages) ? languages : [],
        availableHours: Array.isArray(availableHours) ? availableHours : [],
        workAreaLocation: { type: "Point", coordinates: workAreaLocation.coordinates.map(Number) },
        travelRadiusKm: travelRadiusKm ?? 3,
        expectedMonthlyPay,
        phoneIsRelatives: Boolean(phoneIsRelatives),
        ...(photoUrl ? { photoUrl } : {}),
      },
      { new: true, upsert: true, runValidators: true }
    );

    return sendSuccess(res, { profile }, "Helper profile saved");
  } catch (err) {
    next(err);
  }
};

export const getMyHelperProfile = async (req, res, next) => {
  try {
    const profile = await HelperProfile.findOne({ user: req.user._id });
    return sendSuccess(res, { profile }, "Helper profile fetched");
  } catch (err) {
    next(err);
  }
};