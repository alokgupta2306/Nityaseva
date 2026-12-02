import http from "./http";

export const registerUser = (payload) => http.post("/auth/register", payload);
export const loginUser = (payload) => http.post("/auth/login", payload);
export const googleLoginUser = (idToken) => http.post("/auth/google", { idToken });
export const logoutUser = () => http.post("/auth/logout");
export const fetchMe = () => http.get("/auth/me");
export const setUserLanguage = (language) => http.patch("/users/me/language", { language });
export const setUserRole = (role) => http.post("/users/me/role", { role });
export const saveUserConsent = () => http.post("/users/me/consent");
export const deleteUserAccount = () => http.delete("/users/me");