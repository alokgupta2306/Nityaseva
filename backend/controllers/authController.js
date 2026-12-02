import bcrypt from "bcryptjs";
import User from "../models/User.js";
import FamilyProfile from "../models/FamilyProfile.js";
import HelperProfile from "../models/HelperProfile.js";
import { googleClient } from "../config/google.js";
import { env } from "../config/env.js";
import { ROLES, LANGUAGES } from "../utils/constants.js";
import { signAuthToken, getCookieOptions } from "../utils/token.js";
import { sendSuccess, sendError } from "../utils/response.js";

const attachTokenAndRespond = (res, user, message, statusCode = 200) => {
  const token = signAuthToken({ userId: user._id.toString(), role: user.role });
  res.cookie("token", token, getCookieOptions());
  const safeUser = user.toObject();
  delete safeUser.passwordHash;
  return sendSuccess(
    res,
    { user: safeUser, ...(env.nodeEnv !== "production" ? { token } : {}) },
    message,
    statusCode
  );
};

export const register = async (req, res, next) => {
  try {
    const { username, password, phone, email, language } = req.body;
    const normalizedUsername = String(username).trim().toLowerCase();

    const existing = await User.findOne({
      $or: [
        { username: normalizedUsername },
        ...(email ? [{ email: String(email).trim().toLowerCase() }] : []),
        ...(phone ? [{ phone: String(phone).trim() }] : []),
      ],
    });
    if (existing) {
      return sendError(res, "User with that username, email, or phone already exists", 400);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: normalizedUsername,
      passwordHash,
      email: email ? String(email).trim().toLowerCase() : undefined,
      phone: phone ? String(phone).trim() : undefined,
      language: LANGUAGES.includes(language) ? language : "en",
      role: ROLES.NONE,
      lastLoginAt: new Date(),
    });

    return attachTokenAndRespond(res, user, "Registered successfully", 201);
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const normalizedUsername = String(username).trim().toLowerCase();

    const user = await User.findOne({ username: normalizedUsername }).select("+passwordHash");
    if (!user || !user.passwordHash) {
      return sendError(res, "Invalid credentials", 401);
    }
    if (user.status === "suspended") {
      return sendError(res, "Account is suspended", 403);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return sendError(res, "Invalid credentials", 401);
    }

    user.lastLoginAt = new Date();
    await user.save();

    return attachTokenAndRespond(res, user, "Logged in successfully");
  } catch (err) {
    next(err);
  }
};

export const googleAuth = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!googleClient) {
      return sendError(res, "Google login is not configured", 400);
    }
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
    const payload = ticket.getPayload();
    const googleId = payload.sub;
    const email = payload.email?.toLowerCase();
    const baseUsername = (email ? email.split("@")[0] : `user_${googleId}`).replace(/[^a-zA-Z0-9_]/g, "_");

    let user = await User.findOne({ $or: [{ googleId }, ...(email ? [{ email }] : [])] });
    if (!user) {
      let candidate = baseUsername;
      while (await User.exists({ username: candidate })) {
        candidate = `${baseUsername}_${Math.floor(Math.random() * 1000)}`;
      }
      user = await User.create({
        username: candidate,
        email,
        googleId,
        role: ROLES.NONE,
        lastLoginAt: new Date(),
      });
    } else {
      if (user.status === "suspended") {
        return sendError(res, "Account is suspended", 403);
      }
      if (!user.googleId) user.googleId = googleId;
      user.lastLoginAt = new Date();
      await user.save();
    }

    return attachTokenAndRespond(res, user, "Google login successful");
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: env.nodeEnv === "production",
    sameSite: env.nodeEnv === "production" ? "none" : "lax",
  });
  return sendSuccess(res, null, "Logged out");
};

export const getMe = async (req, res, next) => {
  try {
    let profile = null;
    if (req.user.role === ROLES.FAMILY) {
      profile = await FamilyProfile.findOne({ user: req.user._id });
    } else if (req.user.role === ROLES.HELPER) {
      profile = await HelperProfile.findOne({ user: req.user._id });
    }
    return sendSuccess(res, { user: req.user, profile }, "Current user fetched");
  } catch (err) {
    next(err);
  }
};

export const updateLanguage = async (req, res, next) => {
  try {
    const { language } = req.body;
    if (!LANGUAGES.includes(language)) {
      return sendError(res, "Unsupported language", 400);
    }
    req.user.language = language;
    await req.user.save();
    return sendSuccess(res, { language: req.user.language }, "Language updated");
  } catch (err) {
    next(err);
  }
};

export const setRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (![ROLES.FAMILY, ROLES.HELPER].includes(role)) {
      return sendError(res, "Role must be family or helper", 400);
    }
    if (req.user.role !== ROLES.NONE) {
      return sendError(res, "Role is already assigned and cannot be changed directly", 400);
    }
    req.user.role = role;
    await req.user.save();
    return sendSuccess(res, { user: req.user }, "Role set successfully");
  } catch (err) {
    next(err);
  }
};

export const saveConsent = async (req, res, next) => {
  try {
    req.user.consentAt = new Date();
    await req.user.save();
    return sendSuccess(res, { consentAt: req.user.consentAt }, "Consent recorded");
  } catch (err) {
    next(err);
  }
};

export const deleteMyAccount = async (req, res, next) => {
  try {
    await FamilyProfile.deleteOne({ user: req.user._id });
    await HelperProfile.deleteOne({ user: req.user._id });
    await User.deleteOne({ _id: req.user._id });
    res.clearCookie("token");
    return sendSuccess(res, null, "Account and profile data deleted");
  } catch (err) {
    next(err);
  }
};