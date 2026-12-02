import User from "../models/User.js";
import { verifyAuthToken } from "../utils/token.js";
import { sendError } from "../utils/response.js";

export const protect = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }
    if (!token) {
      return sendError(res, "Authentication required", 401);
    }

    const decoded = verifyAuthToken(token);
    const user = await User.findById(decoded.userId).select("-passwordHash");
    if (!user) {
      return sendError(res, "User not found", 401);
    }
    if (user.status === "suspended") {
      return sendError(res, "Account is suspended", 403);
    }

    req.user = user;
    next();
  } catch (err) {
    return sendError(res, "Invalid or expired session", 401);
  }
};