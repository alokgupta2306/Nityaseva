import dotenv from "dotenv";

dotenv.config();

const toNumber = (val, fallback) => {
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : fallback;
};

export const env = {
  port: toNumber(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  otpProvider: process.env.OTP_PROVIDER || "console",
  smsApiKey: process.env.SMS_API_KEY || "",
  smsSenderId: process.env.SMS_SENDER_ID || "",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
  defaults: {
    qrRadiusMeters: toNumber(process.env.QR_RADIUS_METERS, 100),
    visitAutocloseHours: toNumber(process.env.VISIT_AUTOCLOSE_HOURS, 4),
    disputeWindowHours: toNumber(process.env.DISPUTE_WINDOW_HOURS, 48),
    noticeDays: toNumber(process.env.NOTICE_DAYS, 3),
    locationRetentionDays: toNumber(process.env.LOCATION_RETENTION_DAYS, 30),
  },
  adminSeed: {
    email: process.env.ADMIN_SEED_EMAIL || "",
    password: process.env.ADMIN_SEED_PASSWORD || "",
  },
};