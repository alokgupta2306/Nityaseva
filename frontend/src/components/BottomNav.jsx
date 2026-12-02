import { NavLink, useNavigate } from "react-router-dom";
import { Home, Search, Calendar, Wallet, Bell, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";

export const BottomNav = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user || user.role === "none" || user.role === "admin") return null;

  const items =
    user.role === "family"
      ? [
          { to: "/family/home", label: t("nav.home"), icon: Home },
          { to: "/family/helpers", label: t("nav.find"), icon: Search },
          { to: "/family/statements", label: t("nav.pay"), icon: Wallet },
          { to: "/notifications", label: t("nav.alerts"), icon: Bell },
        ]
      : [
          { to: "/helper/schedule", label: t("nav.schedule"), icon: Calendar },
          { to: "/helper/requests", label: t("nav.requests"), icon: Home },
          { to: "/helper/earnings", label: t("nav.earnings"), icon: Wallet },
          { to: "/notifications", label: t("nav.alerts"), icon: Bell },
        ];

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  return (
    <nav className="fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-2xl justify-around px-2 py-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-[48px] min-w-[64px] flex-col items-center justify-center rounded-xl px-2 text-xs font-semibold ${
                isActive ? "text-[#0F766E]" : "text-slate-600 hover:text-slate-900"
              }`
            }
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </NavLink>
        ))}
        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[48px] min-w-[64px] flex-col items-center justify-center rounded-xl px-2 text-xs font-semibold text-red-600 hover:text-red-700"
        >
          <LogOut className="h-5 w-5" />
          <span>{t("nav.logout", "Logout")}</span>
        </button>
      </div>
    </nav>
  );
};