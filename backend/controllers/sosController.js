import HelperProfile from "../models/HelperProfile.js";
import Engagement from "../models/Engagement.js";
import Visit from "../models/Visit.js";
import SosAlert from "../models/SosAlert.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const triggerSos = async (req, res, next) => {
  try {
    const { latitude, longitude, visitId, addressText } = req.body;
    if (latitude == null || longitude == null) {
      return sendError(res, "latitude and longitude are required", 400);
    }

    const helper = await HelperProfile.findOne({ user: req.user._id });
    if (!helper) return sendError(res, "Helper profile not found", 404);

    let engagementId = null;
    let resolvedAddress = addressText || "";
    if (visitId) {
      const visit = await Visit.findById(visitId).populate("family", "addressText society building flat");
      if (visit) {
        engagementId = visit.engagement;
        if (!resolvedAddress && visit.family) {
          resolvedAddress = [visit.family.flat, visit.family.building, visit.family.society, visit.family.addressText]
            .filter(Boolean)
            .join(", ");
        }
      }
    }

    if (!engagementId) {
      const activeEng = await Engagement.findOne({ helper: helper._id, status: { $in: ["trial", "active"] } });
      engagementId = activeEng?._id;
    }

    const alert = await SosAlert.create({
      helper: helper._id,
      engagement: engagementId,
      visit: visitId || undefined,
      location: { type: "Point", coordinates: [Number(longitude), Number(latitude)] },
      addressText: resolvedAddress,
      status: "open",
    });

    const io = req.app.get("io");
    if (io) {
      io.to("admin").emit("sos:new", { alert, helperName: helper.name });
    }

    return sendSuccess(res, { alert, emergencyNumber: "112" }, "SOS alert sent", 201);
  } catch (err) {
    next(err);
  }
};