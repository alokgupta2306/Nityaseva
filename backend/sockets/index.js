import cookie from "cookie";
import User from "../models/User.js";
import HelperProfile from "../models/HelperProfile.js";
import Visit from "../models/Visit.js";
import LocationPing from "../models/LocationPing.js";
import { verifyAuthToken } from "../utils/token.js";

export const initSockets = (io) => {
  io.use(async (socket, next) => {
    try {
      const parsedCookies = socket.handshake.headers.cookie
        ? cookie.parse(socket.handshake.headers.cookie)
        : {};
      const token = parsedCookies.token || socket.handshake.auth?.token;
      if (!token) return next(new Error("Authentication required"));

      const decoded = verifyAuthToken(token);
      const user = await User.findById(decoded.userId).select("-passwordHash");
      if (!user || user.status === "suspended") return next(new Error("Unauthorized"));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Invalid socket token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
    socket.join(`user:${userId}`);

    if (socket.user.role === "admin") {
      socket.join("admin");
    }

    socket.on("join:engagement", (engagementId) => {
      if (engagementId) socket.join(`engagement:${engagementId}`);
    });

    socket.on("location:ping", async ({ visitId, latitude, longitude, accuracy }) => {
      try {
        if (!visitId || latitude == null || longitude == null) return;
        const helper = await HelperProfile.findOne({ user: socket.user._id });
        if (!helper) return;

        const visit = await Visit.findOne({ _id: visitId, helper: helper._id, closedAt: { $exists: false } });
        if (!visit) return;

        const coords = [Number(longitude), Number(latitude)];
        const ping = await LocationPing.create({
          visit: visit._id,
          helper: helper._id,
          location: { type: "Point", coordinates: coords },
          accuracy: accuracy != null ? Number(accuracy) : undefined,
        });

        io.to("admin").emit("location:ping", {
          visitId: visit._id,
          helperId: helper._id,
          coordinates: coords,
          at: ping.createdAt,
        });
      } catch (err) {
        console.error("Socket location:ping error:", err.message);
      }
    });
  });
};