import { NavLink } from "react-router-dom";
import { Home, Search, Calendar, Wallet, Bell } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const BottomNav = () => {
  const { user } = useAuth();
  if (!user || user.role === "none" || user.role === "admin") return null;

  const items =
    user.role === "family"
      ? [
          { to: "/family/home", label: "Home", icon: Home },
          { to: "/family/helpers", label: "Find", icon: Search },
          { to: "/family/statements", label: "Pay", icon: Wallet },
          { to: "/notifications", label: "Alerts", icon: Bell },
        ]
      : [
          { to: "/helper/schedule", label: "Schedule", icon: Calendar },
          { to: "/helper/requests", label: "Requests", icon: Home },
          { to: "/helper/earnings", label: "Earnings", icon: Wallet },
          { to: "/notifications", label: "Alerts", icon: Bell },
        ];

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
      </div>
    </nav>
  );
};