import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { env } from "./config/env.js";
import { sendSuccess } from "./utils/response.js";
import { apiLimiter } from "./middleware/rateLimiters.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import otpRoutes from "./routes/otpRoutes.js";
import familyRoutes from "./routes/familyRoutes.js";
import helperRoutes from "./routes/helperRoutes.js";
import verificationRoutes from "./routes/verificationRoutes.js";
import searchRoutes from "./routes/searchRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import engagementRoutes from "./routes/engagementRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import visitRoutes from "./routes/visitRoutes.js";
import sosRoutes from "./routes/sosRoutes.js";
import statementRoutes from "./routes/statementRoutes.js";
import ratingRoutes from "./routes/ratingRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

// Trust proxy when deployed behind reverse proxies (e.g., Render/Railway)
if (env.nodeEnv === "production") {
  app.set("trust proxy", 1);
}

app.use(helmet());
app.use(morgan("dev"));
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use("/api", apiLimiter);

app.get("/api/health", (req, res) => {
  return sendSuccess(
    res,
    { status: "ok", timestamp: new Date().toISOString() },
    "Server is healthy"
  );
});

// Core & profile routes
app.use("/api", authRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/family", familyRoutes);
app.use("/api/helper", helperRoutes);
app.use("/api/helper/verification", verificationRoutes);

// Search, selection, engagement & messaging routes
app.use("/api/helpers", searchRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/engagements", engagementRoutes);
app.use("/api/chat", chatRoutes);

// Visits, safety, statements, ratings & notifications routes
app.use("/api/visits", visitRoutes);
app.use("/api/sos", sosRoutes);
app.use("/api/statements", statementRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/notifications", notificationRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;