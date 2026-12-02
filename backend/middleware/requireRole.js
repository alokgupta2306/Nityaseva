import { sendError } from "../utils/response.js";

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return sendError(res, "Access denied for your role", 403);
    }
    next();
  };
};