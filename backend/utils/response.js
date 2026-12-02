export const sendSuccess = (res, data = null, message = "OK", statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (res, message = "Something went wrong", statusCode = 400, data = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data,
  });
};