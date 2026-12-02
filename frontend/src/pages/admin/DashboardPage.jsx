import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAdminStats } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";

const NAV_LINKS = [
  { to: "/admin/verifications", label: "Verifications" },
  { to: "/admin/sos", label: "SOS Centre" },
  { to: "/admin/live", label: "Live Visits" },
  { to: "/admin/disputes", label: "Disputes" },
  { to: "/admin/helpers", label: "Helpers" },
  { to: "/admin/families", label: "Families" },
  { to: "/admin/engagements", label: "Engagements" },
  { to: "/admin/visits", label: "Visits Log" },
  { to: "/admin/statements", label: "Statements" },
  { to: "/admin/payments", label: "Payments Log" },
  { to: "/admin/assist", label: "Assisted Onboarding" },
  { to: "/admin/broadcast", label: "Broadcast" },
  { to: "/admin/settings", label: "Settings" },
  { to: "/admin/audit", label: "Audit Log" },
];

export const DashboardPage = () => {
  const [stats, setStats] = useState({});
  const { logout } = useAuth();

  useEffect(() => {
    getAdminStats().then((res) => setStats(res.data?.data?.stats || {})).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Nityaseva Pilot Admin</h1>
        <button type="button" onClick={logout} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
          Logout
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: "Pending IDs", val: stats.pendingVerifications ?? 0 },
          { label: "Open SOS", val: stats.openSos ?? 0 },
          { label: "Disputes", val: stats.openDisputes ?? 0 },
          { label: "Active Homes", val: stats.activeEngagements ?? 0 },
          { label: "Today Visits", val: stats.todayVisits ?? 0 },
        ].map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">{c.label}</p>
            <p className="mt-1 text-2xl font-extrabold text-[#0F766E]">{c.val}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {NAV_LINKS.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex min-h-[54px] items-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-800 hover:border-[#0F766E]"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
};