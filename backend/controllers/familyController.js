import FamilyProfile from "../models/FamilyProfile.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const upsertFamilyProfile = async (req, res, next) => {
  try {
    const { name, society, building, flat, addressText, homeLocation, tasks, preferredWindow, daysPerWeek, budgetMonthly, photo } = req.body;
    if (!name || !addressText || !homeLocation?.coordinates || homeLocation.coordinates.length !== 2) {
      return sendError(res, "Name, addressText, and homeLocation [lng, lat] are required", 400);
    }

    const profile = await FamilyProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        user: req.user._id,
        name,
        society,
        building,
        flat,
        addressText,
        homeLocation: { type: "Point", coordinates: homeLocation.coordinates.map(Number) },
        tasks: Array.isArray(tasks) ? tasks : [],
        preferredWindow,
        daysPerWeek,
        budgetMonthly,
        photo,
      },
      { new: true, upsert: true, runValidators: true }
    );

    return sendSuccess(res, { profile }, "Family profile saved");
  } catch (err) {
    next(err);
  }
};

export const getMyFamilyProfile = async (req, res, next) => {
  try {
    const profile = await FamilyProfile.findOne({ user: req.user._id });
    return sendSuccess(res, { profile }, "Family profile fetched");
  } catch (err) {
    next(err);
  }
};