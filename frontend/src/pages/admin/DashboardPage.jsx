import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getAdminStats } from "../../api/admin";
import { useAuth } from "../../context/AuthContext";
import { LanguageSwitcher } from "../../components/LanguageSwitcher";

const NAV_LINKS = [
  { to: "/admin/verifications", key: "verifications" },
  { to: "/admin/sos", key: "sos" },
  { to: "/admin/live", key: "live" },
  { to: "/admin/disputes", key: "disputes" },
  { to: "/admin/helpers", key: "helpers" },
  { to: "/admin/families", key: "families" },
  { to: "/admin/engagements", key: "engagements" },
  { to: "/admin/visits", key: "visits" },
  { to: "/admin/statements", key: "statements" },
  { to: "/admin/payments", key: "payments" },
  { to: "/admin/assist", key: "assist" },
  { to: "/admin/broadcast", key: "broadcast" },
  { to: "/admin/settings", key: "settings" },
  { to: "/admin/audit", key: "audit" },
];

export const DashboardPage = () => {
  const { t } = useTranslation();
  const [stats, setStats] = useState({});
  const { logout } = useAuth();

  useEffect(() => {
    getAdminStats().then((res) => setStats(res.data?.data?.stats || {})).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold text-slate-900">{t("admin.dashboardTitle")}</h1>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <button type="button" onClick={logout} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold">
            {t("logout")}
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: t("admin.pendingIds"), val: stats.pendingVerifications ?? 0 },
          { label: t("admin.openSos"), val: stats.openSos ?? 0 },
          { label: t("admin.disputes"), val: stats.openDisputes ?? 0 },
          { label: t("admin.activeHomes"), val: stats.activeEngagements ?? 0 },
          { label: t("admin.todayVisits"), val: stats.todayVisits ?? 0 },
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
            {t(`admin.links.${item.key}`)}
          </Link>
        ))}
      </div>
    </div>
  );
};
