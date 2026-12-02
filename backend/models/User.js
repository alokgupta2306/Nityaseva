import mongoose from "mongoose";
import { ROLES, LANGUAGES } from "../utils/constants.js";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    email: { type: String, trim: true, lowercase: true, sparse: true, unique: true },
    phone: { type: String, trim: true, sparse: true, unique: true },
    phoneVerified: { type: Boolean, default: false },
    passwordHash: { type: String, select: false },
    googleId: { type: String, index: true },
    role: { type: String, enum: Object.values(ROLES), default: ROLES.NONE },
    language: { type: String, enum: LANGUAGES, default: "en" },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    consentAt: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);