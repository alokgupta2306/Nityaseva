import User from "../models/User.js";
import FamilyProfile from "../models/FamilyProfile.js";
import Engagement from "../models/Engagement.js";

export const purgeFamilyAccount = async (userId) => {
  const family = await FamilyProfile.findOne({ user: userId });
  if (family) {
    await Engagement.updateMany(
      { family: family._id, status: { $in: ["trial", "active"] } },
      { status: "ended", endedBy: "admin", endReason: "Account deleted", endDate: new Date(), qrActive: false }
    );
    await FamilyProfile.deleteOne({ _id: family._id });
  }
  await User.deleteOne({ _id: userId });
};