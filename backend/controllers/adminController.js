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

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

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
          idPhotoUrl:
            verification.idPhotoRef && verification.idPhotoRef !== "deleted"
              ? getSignedPrivateUrl(verification.idPhotoRef)
              : null,
          selfieUrl:
            verification.selfieRef && verification.selfieRef !== "deleted"
              ? getSignedPrivateUrl(verification.selfieRef)
              : null,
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
    if (helper) {
      helper.verificationStatus = isApproved ? "approved" : "rejected";
      helper.badges = helper.badges || {};
      helper.badges.idChecked = isApproved;
      await helper.save();
    }

    await logAudit(req.user._id, `verification_${decision}`, "Verification", verification._id, {
      helperId: helper?._id,
      rejectReason: verification.rejectReason,
    });

    if (helper?.user) {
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
    const {
      userId,
      name,
      bio,
      skills,
      languages,
      availableHours,
      workAreaLocation,
      travelRadiusKm,
      expectedMonthlyPay,
      phoneIsRelatives,
    } = req.body;
    const targetUser = await User.findById(userId);
    if (!targetUser) return sendError(res, "User not found", 404);

    targetUser.role = "helper";
    await targetUser.save();

    const coords = (workAreaLocation?.coordinates || [72.8777, 19.076]).map(Number);
    const helper = await HelperProfile.findOneAndUpdate(
      { user: targetUser._id },
      {
        user: targetUser._id,
        name,
        bio,
        skills: skills || [],
        languages: languages || [],
        availableHours: availableHours || [],
        workAreaLocation: { type: "Point", coordinates: coords },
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
    const helpers = await HelperProfile.find()
      .populate("user", "username phone status language")
      .sort({ createdAt: -1 });
    return sendSuccess(res, { helpers }, "Helpers list fetched");
  } catch (err) {
    next(err);
  }
};

export const listFamiliesAdmin = async (req, res, next) => {
  try {
    const families = await FamilyProfile.find()
      .populate("user", "username phone status language deletionScheduledAt")
      .sort({ createdAt: -1 });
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

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select("-passwordHash");
    if (!user) return sendError(res, "User not found", 404);

    if (status === "suspended") {
      const family = await FamilyProfile.findOne({ user: user._id });
      const helper = await HelperProfile.findOne({ user: user._id });
      if (family) {
        await Engagement.updateMany(
          { family: family._id, status: { $in: ["trial", "active"] } },
          { qrActive: false }
        );
      }
      if (helper) {
        await Engagement.updateMany(
          { helper: helper._id, status: { $in: ["trial", "active"] } },
          { qrActive: false }
        );
      }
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

    const wasEnded = engagement.status === "ended";
    if (status) engagement.status = status;
    if (typeof qrActive === "boolean") engagement.qrActive = qrActive;
    if (status === "ended" && !wasEnded) {
      engagement.endedBy = "admin";
      engagement.endReason = endReason || "Ended by admin";
      engagement.endDate = new Date();
      engagement.qrActive = false;
    }
    await engagement.save();

    await logAudit(req.user._id, "update_engagement", "Engagement", engagement._id, {
      status,
      qrActive,
    });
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
        if (decision === "upheld" && visit.engagement && visit.date) {
          const month = String(visit.date).slice(0, 7);
          await recalculateStatement(visit.engagement, month);
        }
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
      const users = await User.find({ role: { $in: ["family", "helper"] }, status: "active" }).select(
        "_id"
      );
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
      if (v.idPhotoRef && v.idPhotoRef !== "deleted") {
        await deletePrivateImage(v.idPhotoRef);
      }
      if (v.selfieRef && v.selfieRef !== "deleted") {
        await deletePrivateImage(v.selfieRef);
      }
      v.idPhotoRef = "deleted";
      v.selfieRef = "deleted";
      await v.save();
    }

    helper.badges = helper.badges || {};
    helper.badges.idChecked = false;
    helper.verificationStatus = "none";
    await helper.save();

    await logAudit(req.user._id, "purge_helper_docs", "HelperProfile", helper._id);
    return sendSuccess(res, null, "Helper documents purged");
  } catch (err) {
    next(err);
  }
};

export const deleteHelperAdmin = async (req, res, next) => {
  try {
    const helper = await HelperProfile.findById(req.params.id);
    if (!helper) return sendError(res, "Helper not found", 404);

    const activeCount = await Engagement.countDocuments({
      helper: helper._id,
      status: { $in: ["trial", "active"] },
    });
    if (activeCount > 0) {
      return sendError(res, "Helper has active engagements. End them first.", 400);
    }

    const verifications = await Verification.find({ helper: helper._id });
    for (const v of verifications) {
      if (v.idPhotoRef && v.idPhotoRef !== "deleted") {
        await deletePrivateImage(v.idPhotoRef);
      }
      if (v.selfieRef && v.selfieRef !== "deleted") {
        await deletePrivateImage(v.selfieRef);
      }
    }

    await Verification.deleteMany({ helper: helper._id });
    await HelperProfile.deleteOne({ _id: helper._id });
    if (helper.user) {
      await User.deleteOne({ _id: helper.user });
    }

    await logAudit(req.user._id, "delete_helper", "HelperProfile", helper._id, {
      name: helper.name,
    });
    return sendSuccess(res, null, "Helper deleted");
  } catch (err) {
    next(err);
  }
};

export const deleteVerificationAdmin = async (req, res, next) => {
  try {
    const verification = await Verification.findById(req.params.id);
    if (!verification) return sendError(res, "Verification not found", 404);

    if (verification.idPhotoRef && verification.idPhotoRef !== "deleted") {
      await deletePrivateImage(verification.idPhotoRef);
    }
    if (verification.selfieRef && verification.selfieRef !== "deleted") {
      await deletePrivateImage(verification.selfieRef);
    }

    const helper = await HelperProfile.findById(verification.helper);
    await Verification.deleteOne({ _id: verification._id });

    // If the helper has no other verification, reset their status
    if (helper) {
      const remaining = await Verification.countDocuments({ helper: helper._id });
      if (remaining === 0) {
        helper.verificationStatus = "none";
        helper.badges = helper.badges || {};
        helper.badges.idChecked = false;
        await helper.save();
      }
    }

    await logAudit(req.user._id, "delete_verification", "Verification", verification._id, {
      helperId: verification.helper,
    });
    return sendSuccess(res, null, "Verification deleted");
  } catch (err) {
    next(err);
  }
};

export const scheduleFamilyDeletion = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findById(req.params.id);
    if (!family) return sendError(res, "Family not found", 404);
    const user = await User.findById(family.user);
    if (!user) return sendError(res, "User not found", 404);

    user.status = "suspended";
    user.deletionScheduledAt = new Date(Date.now() + FIVE_DAYS_MS);
    await user.save();
    await Engagement.updateMany(
      { family: family._id, status: { $in: ["trial", "active"] } },
      { qrActive: false }
    );

    await logAudit(req.user._id, "schedule_family_deletion", "FamilyProfile", family._id, {
      deletionScheduledAt: user.deletionScheduledAt,
    });
    return sendSuccess(
      res,
      { deletionScheduledAt: user.deletionScheduledAt },
      "Family suspended. Permanent deletion in 5 days."
    );
  } catch (err) {
    next(err);
  }
};

export const cancelFamilyDeletion = async (req, res, next) => {
  try {
    const family = await FamilyProfile.findById(req.params.id);
    if (!family) return sendError(res, "Family not found", 404);
    const user = await User.findById(family.user);
    if (!user) return sendError(res, "User not found", 404);

    user.status = "active";
    user.set("deletionScheduledAt", undefined);
    await user.save();
    await Engagement.updateMany(
      { family: family._id, status: { $in: ["trial", "active"] } },
      { qrActive: true }
    );

    await logAudit(req.user._id, "cancel_family_deletion", "FamilyProfile", family._id);
    return sendSuccess(res, null, "Deletion cancelled. Family restored.");
  } catch (err) {
    next(err);
  }
};

export const deleteEngagementAdmin = async (req, res, next) => {
  try {
    const engagement = await Engagement.findById(req.params.id);
    if (!engagement) return sendError(res, "Engagement not found", 404);

    if (["trial", "active"].includes(engagement.status)) {
      return sendError(res, "End this engagement first, then delete it.", 400);
    }

    await Engagement.deleteOne({ _id: engagement._id });
    await logAudit(req.user._id, "delete_engagement", "Engagement", engagement._id);
    return sendSuccess(res, null, "Engagement deleted");
  } catch (err) {
    next(err);
  }
};

export const deleteVisitAdmin = async (req, res, next) => {
  try {
    const visit = await Visit.findById(req.params.id);
    if (!visit) return sendError(res, "Visit not found", 404);
    if (!visit.closedAt) {
      return sendError(res, "Visit is still open. Wait until it is closed.", 400);
    }
    await LocationPing.deleteMany({ visit: visit._id });
    await Visit.deleteOne({ _id: visit._id });
    await logAudit(req.user._id, "delete_visit", "Visit", visit._id);
    return sendSuccess(res, null, "Visit deleted");
  } catch (err) {
    next(err);
  }
};