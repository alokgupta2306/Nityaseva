import crypto from "crypto";
import bcrypt from "bcryptjs";
import OtpCode from "../models/OtpCode.js";
import { env } from "../config/env.js";

export const createAndSendOtp = async (phone, purpose = "phone_verify") => {
  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = await bcrypt.hash(code, 10);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await OtpCode.deleteMany({ phone, purpose });
  await OtpCode.create({ phone, codeHash, expiresAt, purpose });

  if (env.otpProvider === "console" || env.nodeEnv !== "production") {
    console.log(`[DEV OTP] Phone: ${phone} | Purpose: ${purpose} | Code: ${code}`);
    return { delivered: "console" };
  }

  // Hook SMS provider (MSG91 / Twilio) here for production
  return { delivered: "sms" };
};

export const verifyOtpCode = async (phone, code, purpose = "phone_verify") => {
  const record = await OtpCode.findOne({ phone, purpose }).sort({ createdAt: -1 });
  if (!record) return { valid: false, reason: "OTP not found or expired" };
  if (new Date() > record.expiresAt) {
    await OtpCode.deleteOne({ _id: record._id });
    return { valid: false, reason: "OTP expired" };
  }
  if (record.attempts >= 5) {
    return { valid: false, reason: "Too many attempts" };
  }

  const match = await bcrypt.compare(String(code), record.codeHash);
  if (!match) {
    record.attempts += 1;
    await record.save();
    return { valid: false, reason: "Invalid OTP" };
  }

  await OtpCode.deleteMany({ phone, purpose });
  return { valid: true };
};