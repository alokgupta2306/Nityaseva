import Engagement from "../models/Engagement.js";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import Rating from "../models/Rating.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const createRating = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findOne({ user: req.user._id });
    if (!family) return sendError(res, "Family profile not found", 404);

    const { engagementId, stars, comment } = req.body;
    const engagement = await Engagement.findOne({ _id: engagementId, family: family._id });
    if (!engagement) return sendError(res, "Engagement not found", 404);

    const starNum = Number(stars);
    if (!Number.isFinite(starNum) || starNum < 1 || starNum > 5) {
      return sendError(res, "Stars must be between 1 and 5", 400);
    }

    const rating = await Rating.findOneAndUpdate(
      { engagement: engagement._id, family: family._id },
      {
        engagement: engagement._id,
        family: family._id,
        helper: engagement.helper,
        stars: starNum,
        comment,
        hidden: false,
      },
      { new: true, upsert: true, runValidators: true }
    );

    const allRatings = await Rating.find({ helper: engagement.helper, hidden: false });
    const count = allRatings.length;
    const avg = count > 0 ? Math.round((allRatings.reduce((s, r) => s + r.stars, 0) / count) * 10) / 10 : 0;

    await HelperProfile.findByIdAndUpdate(engagement.helper, {
      ratingAvg: avg,
      ratingCount: count,
    });

    return sendSuccess(res, { rating, ratingAvg: avg, ratingCount: count }, "Rating saved", 201);
  } catch (err) {
    next(err);
  }
};

export const getMyRatings = async (req, res, next) => {
  try {
    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendSuccess(res, { ratings: [], ratingAvg: 0, ratingCount: 0 }, "No helper profile");

    const ratings = await Rating.find({ helper: helper._id, hidden: false }).sort({ createdAt: -1 });
    return sendSuccess(
      res,
      { ratings, ratingAvg: helper.ratingAvg, ratingCount: helper.ratingCount },
      "Ratings fetched"
    );
  } catch (err) {
    next(err);
  }
};