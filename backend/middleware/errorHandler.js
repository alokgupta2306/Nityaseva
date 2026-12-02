import { sendError } from "../utils/response.js";

export const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === "CastError") {
    return sendError(res, "Invalid ID", 400);
  }

  if (err.name === "ValidationError") {
    return sendError(res, err.message, 400);
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : err.message || "Internal server error";

  return sendError(res, message, statusCode);
};