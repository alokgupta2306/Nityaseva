import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminHelpers, setUserStatus, deleteHelper } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const HelpersPage = () => {
  const { t } = useTranslation();
  const [list, setList] = useState([]);

  const load = () => {
    getAdminHelpers()
      .then((r) => setList(r.data?.data?.helpers || []))
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const toggleSuspend = async (u) => {
    if (!u?._id) return;
    try {
      await setUserStatus(u._id, u.status === "suspended" ? "active" : "suspended");
      toast.success(t("admin.statusUpdated"));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeHelper = async (h) => {
    if (!window.confirm(`Delete ${h.name}? This cannot be undone.`)) return;
    try {
      await deleteHelper(h._id);
      toast.success("Helper deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.helpersDirectory")}</h1>
      {list.map((h) => (
        <div
          key={h._id}
          className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
        >
          <Link to={`/admin/helpers/${h._id}`} className="flex-1 hover:text-[#0F766E]">
            <p className="font-bold">
              {h.name}{" "}
              <span className="text-xs font-normal text-slate-500">
                ({h.user?.username})
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {t("helpers.expectedLabel")}: {formatINR(h.expectedMonthlyPay)}/{t("common.mo")} •{" "}
              {t("helpers.skillsLabel")}: {(h.skills || []).map((s) => t(`skills.${s}`, s)).join(", ")}
            </p>
          </Link>
          <div className="flex items-center gap-2">
            <StatusChip status={h.verificationStatus || "pending"} />
            <button
              type="button"
              onClick={() => toggleSuspend(h.user)}
              className="min-h-[38px] rounded-xl border border-slate-300 px-3 text-xs font-bold"
            >
              {h.user?.status === "suspended" ? t("admin.activate") : t("admin.suspend")}
            </button>
            <button
              type="button"
              onClick={() => removeHelper(h)}
              className="min-h-[38px] rounded-xl border border-red-300 px-3 text-xs font-bold text-red-600"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};