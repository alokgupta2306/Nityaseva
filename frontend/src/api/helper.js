import http from "./http";

export const getHelperProfile = () => http.get("/helper/profile");
export const saveHelperProfile = (payload) => http.put("/helper/profile", payload);
export const sendPhoneOtp = (phone) => http.post("/otp/send", { phone });
export const verifyPhoneOtp = (phone, code) => http.post("/otp/verify", { phone, code });
export const submitVerification = (formData) =>
  http.post("/helper/verification", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const getVerificationStatus = () => http.get("/helper/verification");
export const listRequests = () => http.get("/requests");
export const respondRequest = (requestId, decision) =>
  http.patch(`/requests/${requestId}/respond`, { decision });
export const getMyRatings = () => http.get("/ratings/me");