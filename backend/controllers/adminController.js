import User from "../models/User.js";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import Verification from "../models/Verification.js";
import Engagement from "../models/Engagement.js";
import Visit from "../models/Visit.js";
import LocationPing from "../models/LocationPing.js";
import SosAlert from "../models/SosAlert.js";
import MonthlyStatement from "../models/MonthlyStatement.js";
import PaymentRecord from "../models/PaymentRecord.js";
import Rating from "../models/Rating.js";
import Dispute from "../models/Dispute.js";
import AuditLog from "../models/AuditLog.js";
import Setting from "../models/Setting.js";
import { getSignedPrivateUrl, deletePrivateImage } from "../services/storageService.js";
import { createNotification } from "../services/notificationService.js";
import { recalculateStatement } from "../services/statementService.js";
import { sendSuccess, sendError } from "../utils/response.js";

const logAudit = async (adminId, action, targetType, targetId, summary = null) => {
  await AuditLog.create({
    admin: adminId,
    action,
    targetType,
    targetId: String(targetId),
    summary,
    at: new Date(),
  });
};

export const getAdminStats = async (req, res, next) => {
  try {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
    const [pendingVerifications, openSos, openDisputes, activeEngagements, todayVisits] =
      await Promise.all([
        Verification.countDocuments({ status: "pending" }),
        SosAlert.countDocuments({ status: { $in: ["open", "acknowledged"] } }),
        Dispute.countDocuments({ status: "open" }),
        Engagement.countDocuments({ status: { $in: ["trial", "active"] } }),
        Visit.countDocuments({ date: today }),
      ]);

    return sendSuccess(
      res,
      { stats: { pendingVerifications, openSos, openDisputes, activeEngagements, todayVisits } },
      "Admin stats fetched"
    );
  } catch (err) {
    next(err);
  }
};

export const listVerifications = async (req, res, next) => {
  try {
    const verifications = await Verification.find({ status: req.query.status || "pending" })
      .populate({
        path: "helper",
        populate: { path: "user", select: "username phone phoneVerified language" },
      })
      .sort({ createdAt: -1 });
    return sendSuccess(res, { verifications }, "Verification queue fetched");
  } catch (err) {
    next(err);
  }
};

export const getVerificationDetail = async (req, res, next) => {
  try {
    const verification = await Verification.findById(req.params.id).populate({
      path: "helper",
      populate: { path: "user", select: "username phone phoneVerified language" },
    });
    if (!verification) return sendError(res, "Verification not found", 404);

    return sendSuccess(
      res,
      {
        verification,
        signedUrls: {
          idPhotoUrl: getSignedPrivateUrl(verification.idPhotoRef),
          selfieUrl: getSignedPrivateUrl(verification.selfieRef),
        },
      },
      "Verification detail fetched"
    );
  } catch (err) {
    next(err);
  }
};

export const reviewVerification = async (req, res, next) => {
  try {
    const { decision, rejectReason } = req.body; // "approve" | "reject"
    if (!["approve", "reject"].includes(decision)) {
      return sendError(res, "Decision must be approve or reject", 400);
    }

    const verification = await Verification.findById(req.params.id).populate({
      path: "helper",
      populate: { path: "user" },
    });
    if (!verification) return sendError(res, "Verification not found", 404);

    const isApproved = decision === "approve";
    verification.status = isApproved ? "approved" : "rejected";
    verification.reviewedBy = req.user._id;
    verification.reviewedAt = new Date();
    verification.rejectReason = isApproved ? undefined : rejectReason || "Verification rejected";
    await verification.save();

    const helper = verification.helper;
    helper.verificationStatus = isApproved ? "approved" : "rejected";
    helper.badges.idChecked = isApproved;
    await helper.save();

    await logAudit(req.user._id, `verification_${decision}`, "Verification", verification._id, {
      helperId: helper._id,
      rejectReason: verification.rejectReason,
    });

    if (helper.user) {
      await createNotification({
        io: req.app.get("io"),
        userId: helper.user._id,
        type: "VERIFICATION_DECISION",
        language: helper.user.language,
        link: "/helper/verify",
        customTitle: isApproved ? "Profile Verified" : "Verification Update",
        customBody: isApproved
          ? "Your profile is verified with the ID Checked badge."
          : `Verification failed: ${verification.rejectReason}. Try again.`,
      });
    }

    return sendSuccess(res, { verification, helper }, `Verification ${verification.status}`);
  } catch (err) {
    next(err);
  }
};

export const assistCreateHelper = async (req, res, next) => {
  try {
    const { userId, name, bio, skills, languages, availableHours, workAreaLocation, travelRadiusKm, expectedMonthlyPay, phoneIsRelatives } = req.body;
    const targetUser = await User.findById(userId);
    if (!targetUser) return sendError(res, "User not found", 404);

    targetUser.role = "helper";
    await targetUser.save();

    const helper = await HelperProfile.findOneAndUpdate(
      { user: targetUser._id },
      {
        user: targetUser._id,
        name,
        bio,
        skills: skills || [],
        languages: languages || [],
        availableHours: availableHours || [],
        workAreaLocation: { type: "Point", coordinates: (workAreaLocation?.coordinates || [72.8777, 19.076]).map(Number) },
        travelRadiusKm: travelRadiusKm ?? 3,
        expectedMonthlyPay: expectedMonthlyPay ?? 0,
        phoneIsRelatives: Boolean(phoneIsRelatives),
        assistedBy: req.user._id,
      },
      { new: true, upsert: true }
    );

    await logAudit(req.user._id, "assisted_helper_profile", "HelperProfile", helper._id, {
      userId: targetUser._id,
    });

    return sendSuccess(res, { helper }, "Assisted helper profile saved", 201);
  } catch (err) {
    next(err);
  }
};

export const listHelpersAdmin = async (req, res, next) => {
  try {
    const helpers = await HelperProfile.find().populate("user", "username phone status language").sort({ createdAt: -1 });
    return sendSuccess(res, { helpers }, "Helpers list fetched");
  } catch (err) {
    next(err);
  }
};

export const listFamiliesAdmin = async (req, res, next) => {
  try {
    const families = await FamilyProfile.find().populate("user", "username phone status language").sort({ createdAt: -1 });
    return sendSuccess(res, { families }, "Families list fetched");
  } catch (err) {
    next(err);
  }
};

export const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // "active" | "suspended"
    if (!["active", "suspended"].includes(status)) {
      return sendError(res, "Status must be active or suspended", 400);
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select("-passwordHash");
    if (!user) return sendError(res, "User not found", 404);

    if (status === "suspended") {
      const family = await FamilyProfile.findOne({ user: user._id });
      const helper = await HelperProfile.findOne({ user: user._id });
      if (family) await Engagement.updateMany({ family: family._id, status: { $in: ["trial", "active"] } }, { qrActive: false });
      if (helper) await Engagement.updateMany({ helper: helper._id, status: { $in: ["trial", "active"] } }, { qrActive: false });
    }

    await logAudit(req.user._id, `user_${status}`, "User", user._id, { status });
    return sendSuccess(res, { user }, `User ${status}`);
  } catch (err) {
    next(err);
  }
};

export const listEngagementsAdmin = async (req, res, next) => {
  try {
    const engagements = await Engagement.find()
      .populate("family", "name society building flat")
      .populate("helper", "name skills")
      .sort({ updatedAt: -1 });
    return sendSuccess(res, { engagements }, "Engagements fetched");
  } catch (err) {
    next(err);
  }
};

export const updateEngagementAdmin = async (req, res, next) => {
  try {
    const { status, qrActive, endReason } = req.body;
    const engagement = await Engagement.findById(req.params.id);
    if (!engagement) return sendError(res, "Engagement not found", 404);

    if (status) engagement.status = status;
    if (typeof qrActive === "boolean") engagement.qrActive = qrActive;
    if (status === "ended") {
      engagement.endedBy = "admin";
      engagement.endReason = endReason || "Ended by admin";
      engagement.endDate = new Date();
      engagement.qrActive = false;
    }
    await engagement.save();

    await logAudit(req.user._id, "update_engagement", "Engagement", engagement._id, { status, qrActive });
    return sendSuccess(res, { engagement }, "Engagement updated");
  } catch (err) {
    next(err);
  }
};

export const getLiveVisits = async (req, res, next) => {
  try {
    const openVisits = await Visit.find({ closedAt: { $exists: false } })
      .populate("helper", "name")
      .populate("family", "name society building flat addressText");

    const live = await Promise.all(
      openVisits.map(async (v) => {
        const lastPing = await LocationPing.findOne({ visit: v._id }).sort({ createdAt: -1 });
        return {
          visit: v,
          lastLocation: lastPing?.location || v.scanLocation,
          lastUpdateAt: lastPing?.createdAt || v.scanAt,
        };
      })
    );

    return sendSuccess(res, { live }, "Live visits fetched");
  } catch (err) {
    next(err);
  }
};

export const listVisitsAdmin = async (req, res, next) => {
  try {
    const visits = await Visit.find()
      .populate("helper", "name")
      .populate("family", "name society")
      .sort({ scanAt: -1 })
      .limit(200);
    return sendSuccess(res, { visits }, "Visits log fetched");
  } catch (err) {
    next(err);
  }
};

export const listSosAlerts = async (req, res, next) => {
  try {
    const alerts = await SosAlert.find()
      .populate({
        path: "helper",
        populate: { path: "user", select: "phone username" },
      })
      .sort({ createdAt: -1 });
    return sendSuccess(res, { alerts }, "SOS alerts fetched");
  } catch (err) {
    next(err);
  }
};

export const updateSosAlert = async (req, res, next) => {
  try {
    const { status, notes } = req.body; // "acknowledged" | "resolved"
    const alert = await SosAlert.findById(req.params.id);
    if (!alert) return sendError(res, "SOS alert not found", 404);

    if (status === "acknowledged") {
      alert.status = "acknowledged";
      alert.acknowledgedBy = req.user._id;
    } else if (status === "resolved") {
      alert.status = "resolved";
      alert.resolvedBy = req.user._id;
      alert.resolvedAt = new Date();
    }
    if (notes) alert.notes = notes;
    await alert.save();

    await logAudit(req.user._id, `sos_${alert.status}`, "SosAlert", alert._id, { notes });

    const io = req.app.get("io");
    if (io) {
      io.to("admin").emit("sos:update", { alert });
    }

    return sendSuccess(res, { alert }, "SOS alert updated");
  } catch (err) {
    next(err);
  }
};

export const listDisputesAdmin = async (req, res, next) => {
  try {
    const disputes = await Dispute.find().sort({ createdAt: -1 });
    return sendSuccess(res, { disputes }, "Disputes fetched");
  } catch (err) {
    next(err);
  }
};

export const decideDispute = async (req, res, next) => {
  try {
    const { decision, decisionNotes } = req.body; // "upheld" | "rejected"
    if (!["upheld", "rejected"].includes(decision)) {
      return sendError(res, "Decision must be upheld or rejected", 400);
    }

    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) return sendError(res, "Dispute not found", 404);

    dispute.status = decision;
    dispute.decidedBy = req.user._id;
    dispute.decisionNotes = decisionNotes || "";
    dispute.decidedAt = new Date();
    await dispute.save();

    if (dispute.targetType === "visit") {
      const visit = await Visit.findById(dispute.targetId);
      if (visit) {
        visit.disputeStatus = decision;
        if (decision === "upheld") {
          visit.valid = false;
        }
        await visit.save();
      }
    }

    await logAudit(req.user._id, `dispute_${decision}`, "Dispute", dispute._id, { decisionNotes });
    return sendSuccess(res, { dispute }, "Dispute decision recorded");
  } catch (err) {
    next(err);
  }
};

export const listStatementsAdmin = async (req, res, next) => {
  try {
    const statements = await MonthlyStatement.find().sort({ month: -1, createdAt: -1 });
    return sendSuccess(res, { statements }, "All statements fetched");
  } catch (err) {
    next(err);
  }
};

export const listPaymentsAdmin = async (req, res, next) => {
  try {
    const payments = await PaymentRecord.find().sort({ recordedAt: -1 }).limit(300);
    return sendSuccess(res, { payments }, "All payment records fetched");
  } catch (err) {
    next(err);
  }
};

export const hideRatingComment = async (req, res, next) => {
  try {
    const rating = await Rating.findByIdAndUpdate(req.params.id, { hidden: true }, { new: true });
    if (!rating) return sendError(res, "Rating not found", 404);
    await logAudit(req.user._id, "hide_rating", "Rating", rating._id);
    return sendSuccess(res, { rating }, "Rating comment hidden");
  } catch (err) {
    next(err);
  }
};

export const broadcastNotification = async (req, res, next) => {
  try {
    const { title, body, society } = req.body;
    if (!title || !body) return sendError(res, "Title and body are required", 400);

    let targetUserIds = [];
    if (society) {
      const families = await FamilyProfile.find({ society }).select("user");
      targetUserIds = families.map((f) => f.user);
    } else {
      const users = await User.find({ role: { $in: ["family", "helper"] }, status: "active" }).select("_id");
      targetUserIds = users.map((u) => u._id);
    }

    await Promise.all(
      targetUserIds.map((userId) =>
        createNotification({
          io: req.app.get("io"),
          userId,
          type: "BROADCAST",
          link: "/notifications",
          customTitle: title,
          customBody: body,
        })
      )
    );

    await logAudit(req.user._id, "broadcast_notification", "Notification", society || "all", {
      count: targetUserIds.length,
    });
    return sendSuccess(res, { recipientCount: targetUserIds.length }, "Broadcast sent");
  } catch (err) {
    next(err);
  }
};

export const getSettings = async (req, res, next) => {
  try {
    const settings = await Setting.find();
    return sendSuccess(res, { settings }, "Settings fetched");
  } catch (err) {
    next(err);
  }
};

export const updateSettings = async (req, res, next) => {
  try {
    const entries = Object.entries(req.body || {});
    for (const [key, value] of entries) {
      await Setting.findOneAndUpdate({ key }, { key, value }, { upsert: true, new: true });
    }
    await logAudit(req.user._id, "update_settings", "Setting", "global", req.body);
    const settings = await Setting.find();
    return sendSuccess(res, { settings }, "Settings updated");
  } catch (err) {
    next(err);
  }
};

export const listAuditLogs = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().populate("admin", "username").sort({ at: -1 }).limit(200);
    return sendSuccess(res, { logs }, "Audit logs fetched");
  } catch (err) {
    next(err);
  }
};

export const purgeHelperDocuments = async (req, res, next) => {
  try {
    const helper = await HelperProfile.findById(req.params.helperId);
    if (!helper) return sendError(res, "Helper not found", 404);

    const verifications = await Verification.find({ helper: helper._id });
    for (const v of verifications) {
      await deletePrivateImage(v.idPhotoRef);
      await deletePrivateImage(v.selfieRef);
      v.idPhotoRef = "deleted";
      v.selfieRef = "deleted";
      await v.save();
    }

    helper.badges.idChecked = false;
    helper.verificationStatus = "none";
    await helper.save();

    await logAudit(req.user._id, "purge_helper_docs", "HelperProfile", helper._id);
    return sendSuccess(res, null, "Helper documents purged");
  } catch (err) {
    next(err);
  }
};