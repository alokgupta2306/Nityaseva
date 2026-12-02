import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";

export const FloatingLogout = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user || !["admin", "none"].includes(user.role)) return null;

  const handleLogout = async () => {
    const wasAdmin = user.role === "admin";
    await logout();
    navigate(wasAdmin ? "/admin/login" : "/auth");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="fixed top-3 right-3 z-40 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-red-300 bg-white px-3 text-xs font-bold text-red-600 shadow-sm"
    >
      <LogOut className="h-4 w-4" />
      {t("nav.logout", "Logout")}
    </button>
  );
};