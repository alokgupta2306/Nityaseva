import http from "./http";

export const listEngagements = () => http.get("/engagements");
export const getEngagement = (id) => http.get(`/engagements/${id}`);
export const getEngagementQr = (id) => http.get(`/engagements/${id}/qr`);
export const confirmMonthlyPlan = (id, payload) => http.post(`/engagements/${id}/confirm`, payload);
export const endEngagement = (id, payload) => http.post(`/engagements/${id}/end`, payload);
export const leaveEngagement = (id, reason) => http.post(`/engagements/${id}/leave`, { reason });
export const getChatMessages = (engagementId) => http.get(`/chat/${engagementId}`);
export const sendChatMessage = (engagementId, payload) => http.post(`/chat/${engagementId}`, payload);
export const respondChatOffer = (messageId, decision) =>
  http.patch(`/chat/offers/${messageId}`, { decision });
export const listNotifications = () => http.get("/notifications");
export const markNotificationRead = (id) => http.patch(`/notifications/${id}/read`);