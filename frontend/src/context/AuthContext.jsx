import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { fetchMe, logoutUser } from "../api/auth";
import { setStoredToken } from "../api/http";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const res = await fetchMe();
      const fetchedUser = res.data?.data?.user || null;
      setUser(fetchedUser);
      setProfile(res.data?.data?.profile || null);
      return fetchedUser;
    } catch {
      setUser(null);
      setProfile(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const applyAuthSession = useCallback((authPayload) => {
    if (!authPayload) return;
    if (authPayload.token) {
      setStoredToken(authPayload.token);
    }
    if (authPayload.user) {
      setUser(authPayload.user);
    }
    if (Object.prototype.hasOwnProperty.call(authPayload, "profile")) {
      setProfile(authPayload.profile);
    }
  }, []);

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      setStoredToken(null);
      setUser(null);
      setProfile(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        setUser,
        setProfile,
        applyAuthSession,
        refreshMe,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);