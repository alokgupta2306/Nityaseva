import { createAndSendOtp, verifyOtpCode } from "../services/otpService.js";
import { sendSuccess, sendError } from "../utils/response.js";

export const sendOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) {
      return sendError(res, "Phone number is required", 400);
    }

    const result = await createAndSendOtp(String(phone).trim());
    return sendSuccess(res, result, "OTP sent");
  } catch (err) {
    next(err);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const { phone, code } = req.body;
    if (!phone || !code) {
      return sendError(res, "Phone and OTP code are required", 400);
    }

    const check = await verifyOtpCode(String(phone).trim(), String(code).trim());
    if (!check.valid) {
      return sendError(res, check.reason, 400);
    }

    req.user.phone = String(phone).trim();
    req.user.phoneVerified = true;
    await req.user.save();

    return sendSuccess(
      res,
      { phone: req.user.phone, phoneVerified: true },
      "Phone verified"
    );
  } catch (err) {
    next(err);
  }
};