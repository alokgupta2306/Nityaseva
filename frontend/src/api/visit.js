import http from "./http";

export const scanQrVisit = (payload) => http.post("/visits/scan", payload);
export const pingVisitLocation = (visitId, payload) => http.post(`/visits/${visitId}/ping`, payload);
export const completeVisit = (visitId) => http.post(`/visits/${visitId}/done`);
export const listVisits = (params) => http.get("/visits", { params });
export const getVisitDetail = (visitId) => http.get(`/visits/${visitId}`);
export const disputeVisit = (visitId, reason) => http.post(`/visits/${visitId}/dispute`, { reason });
export const sendSosAlert = (payload) => http.post("/sos", payload);
