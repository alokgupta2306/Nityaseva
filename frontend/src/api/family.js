import http from "./http";

export const getFamilyProfile = () => http.get("/family/profile");
export const saveFamilyProfile = (payload) => http.put("/family/profile", payload);
export const searchNearbyHelpers = (params) => http.get("/helpers/nearby", { params });
export const getHelperDetail = (helperId) => http.get(`/helpers/${helperId}`);
export const sendSelectRequest = (payload) => http.post("/requests", payload);
export const rateHelper = (payload) => http.post("/ratings", payload);