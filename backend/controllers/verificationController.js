import HelperProfile from "../models/HelperProfile.js";
import Verification from "../models/Verification.js";
import { uploadPrivateImage } from "../services/storageService.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const submitVerification = async (req, res, next) => {
  try {
    const helperProfile = await HelperProfile.findOne({ user: req.user._id });
    if (!helperProfile) {
      return sendError(res, "Complete your helper profile first", 400);
    }

    const idFile = req.files?.idPhoto?.[0];
    const selfieFile = req.files?.selfie?.[0];
    if (!req.body.idType || !idFile || !selfieFile) {
      return sendError(res, "idType, idPhoto, and selfie image files are required", 400);
    }

    const idPhotoRef = await uploadPrivateImage(idFile.buffer, "nityaseva/ids");
    const selfieRef = await uploadPrivateImage(selfieFile.buffer, "nityaseva/selfies");

    const verification = await Verification.create({
      helper: helperProfile._id,
      idType: String(req.body.idType).trim(),
      idPhotoRef,
      selfieRef,
      otpVerifiedAt: req.user.phoneVerified ? new Date() : undefined,
      status: "pending",
      consentTextVersion: req.body.consentTextVersion || "v1.0",
    });

    helperProfile.verificationStatus = "pending";
    await helperProfile.save();

    return sendSuccess(res, { verification }, "Verification submitted for review", 201);
  } catch (err) {
    next(err);
  }
};

export const getMyVerification = async (req, res, next) => {
  try {
    const helperProfile = await HelperProfile.findOne({ user: req.user._id });
    if (!helperProfile) {
      return sendSuccess(res, { verification: null, status: "none" }, "No helper profile yet");
    }
    const latest = await Verification.findOne({ helper: helperProfile._id }).sort({ createdAt: -1 });
    return sendSuccess(
      res,
      { verification: latest, status: helperProfile.verificationStatus },
      "Verification status fetched"
    );
  } catch (err) {
    next(err);
  }
};