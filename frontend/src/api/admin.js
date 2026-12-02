import http from "./http";

export const getAdminStats = () => http.get("/admin/stats");
export const getVerifications = (status = "pending") =>
  http.get("/admin/verifications", { params: { status } });
export const getVerificationDetail = (id) => http.get(`/admin/verifications/${id}`);
export const decideVerification = (id, payload) => http.patch(`/admin/verifications/${id}`, payload);
export const deleteVerification = (id) => http.delete(`/admin/verifications/${id}`);
export const assistHelper = (payload) => http.post("/admin/assist/helper", payload);
export const getAdminHelpers = () => http.get("/admin/helpers");
export const deleteHelper = (id) => http.delete(`/admin/helpers/${id}`);
export const getAdminFamilies = () => http.get("/admin/families");
export const deleteFamily = (id) => http.delete(`/admin/families/${id}`);
export const restoreFamily = (id) => http.patch(`/admin/families/${id}/restore`);
export const setUserStatus = (userId, status) =>
  http.patch(`/admin/users/${userId}/status`, { status });
export const getAdminEngagements = () => http.get("/admin/engagements");
export const updateAdminEngagement = (id, payload) => http.patch(`/admin/engagements/${id}`, payload);
export const deleteEngagement = (id) => http.delete(`/admin/engagements/${id}`);
export const getLiveVisits = () => http.get("/admin/live");
export const getAdminVisits = () => http.get("/admin/visits");
export const deleteVisit = (id) => http.delete(`/admin/visits/${id}`);
export const getAdminSos = () => http.get("/admin/sos");
export const updateSos = (id, payload) => http.patch(`/admin/sos/${id}`, payload);
export const getAdminDisputes = () => http.get("/admin/disputes");
export const decideDispute = (id, payload) => http.patch(`/admin/disputes/${id}`, payload);
export const getAdminStatements = () => http.get("/admin/statements");
export const getAdminPayments = () => http.get("/admin/payments");
export const hideRating = (id) => http.patch(`/admin/ratings/${id}/hide`);
export const sendBroadcast = (payload) => http.post("/admin/broadcast", payload);
export const getAdminSettings = () => http.get("/admin/settings");
export const updateAdminSettings = (payload) => http.put("/admin/settings", payload);
export const getAuditLogs = () => http.get("/admin/audit");