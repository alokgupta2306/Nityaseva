import Engagement from "../models/Engagement.js";
import { distanceInMeters } from "./geoService.js";

const toMinutes = (hhmm) => {
  if (!hhmm || typeof hhmm !== "string") return null;
  const [h, m] = hhmm.split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
};

// Checks overlap and travel buffer across active/trial engagements of a helper
export const checkScheduleConflict = async ({
  helperId,
  newSchedule = [],
  newLocationCoords = null,
  excludeEngagementId = null,
}) => {
  if (!Array.isArray(newSchedule) || newSchedule.length === 0) {
    return { conflict: false };
  }

  const query = {
    helper: helperId,
    status: { $in: ["trial", "active"] },
  };
  if (excludeEngagementId) {
    query._id = { $ne: excludeEngagementId };
  }

  const existingEngagements = await Engagement.find(query).populate("family", "homeLocation society");

  for (const eng of existingEngagements) {
    const distMeters =
      newLocationCoords && eng.family?.homeLocation?.coordinates
        ? distanceInMeters(newLocationCoords, eng.family.homeLocation.coordinates)
        : 500;
    // ~5 km/h walking speed (~83 m/min) + 15 min buffer
    const travelBufferMin = Math.ceil(distMeters / 83) + 15;

    for (const slotA of newSchedule) {
      for (const slotB of eng.schedule || []) {
        if (!slotA.weekday || !slotB.weekday) continue;
        if (slotA.weekday.toLowerCase() !== slotB.weekday.toLowerCase()) continue;

        const startA = toMinutes(slotA.from);
        const endA = toMinutes(slotA.to);
        const startB = toMinutes(slotB.from);
        const endB = toMinutes(slotB.to);
        if (startA == null || endA == null || startB == null || endB == null) continue;

        const overlapsWithBuffer = startA < endB + travelBufferMin && endA + travelBufferMin > startB;
        if (overlapsWithBuffer) {
          return {
            conflict: true,
            reason: `Schedule overlaps or lacks travel buffer (${travelBufferMin} min) on ${slotA.weekday}`,
          };
        }
      }
    }
  }

  return { conflict: false };
};