import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminFamilies, setUserStatus } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const FamilyDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [family, setFamily] = useState(null);

  const load = useCallback(() => {
    getAdminFamilies()
      .then((r) => {
        const all = r.data?.data?.families || [];
        setFamily(all.find((item) => String(item._id) === String(id)) || null);
      })
      .catch((err) => toast.error(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async () => {
    if (!family?.user?._id) return;
    const nextStatus = family.user.status === "suspended" ? "active" : "suspended";
    await setUserStatus(family.user._id, nextStatus);
    toast.success(t("admin.accountStatusUpdated", { status: t(`statuses.${nextStatus}`, nextStatus) }));
    load();
  };

  if (!family) {
    return (
      <div className="mx-auto max-w-xl px-4 py-6">
        <p className="text-sm text-slate-600">{t("admin.loadingFamily")}</p>
        <Link to="/admin/families" className="mt-3 inline-block text-xs font-bold text-[#0F766E]">
          {t("common.backToFamilies")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
      <Link to="/admin/families" className="inline-block text-xs font-bold text-[#0F766E]">
        {t("common.backToFamilies")}
      </Link>
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{family.name}</h1>
          <StatusChip status={family.user?.status || "active"} />
        </div>
        <p className="text-xs text-slate-500">
          {t("auth.username")}: {family.user?.username} • {t("admin.phone")}: {family.user?.phone || t("common.na")}
        </p>
        <p className="text-sm text-slate-700">{family.addressText}</p>
        <p className="text-xs text-slate-600">
          {t("familyRequests.tasks")}: {(family.tasks || []).map((s) => t(`skills.${s}`, s)).join(", ")} •{" "}
          {t("admin.budget")}: {formatINR(family.budgetMonthly)}/{t("common.mo")}
        </p>
        <button
          type="button"
          onClick={toggleStatus}
          className="mt-3 min-h-[42px] rounded-xl border border-slate-300 px-4 text-xs font-bold"
        >
          {family.user?.status === "suspended" ? t("admin.activateAccount") : t("admin.suspendAccount")}
        </button>
      </div>
    </div>
  );
};
