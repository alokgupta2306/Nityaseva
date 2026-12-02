import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminHelpers, setUserStatus } from "../../api/admin";
import { Badge } from "../../components/Badge";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const HelperDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [helper, setHelper] = useState(null);

  const load = useCallback(() => {
    getAdminHelpers()
      .then((r) => {
        const all = r.data?.data?.helpers || [];
        setHelper(all.find((item) => String(item._id) === String(id)) || null);
      })
      .catch((err) => toast.error(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async () => {
    if (!helper?.user?._id) return;
    const nextStatus = helper.user.status === "suspended" ? "active" : "suspended";
    await setUserStatus(helper.user._id, nextStatus);
    toast.success(t("admin.accountStatusUpdated", { status: t(`statuses.${nextStatus}`, nextStatus) }));
    load();
  };

  if (!helper) {
    return (
      <div className="mx-auto max-w-xl px-4 py-6">
        <p className="text-sm text-slate-600">{t("admin.loadingHelper")}</p>
        <Link to="/admin/helpers" className="mt-3 inline-block text-xs font-bold text-[#0F766E]">
          {t("common.backToHelpers")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
      <Link to="/admin/helpers" className="inline-block text-xs font-bold text-[#0F766E]">
        {t("common.backToHelpers")}
      </Link>
      <div className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{helper.name}</h1>
          <StatusChip status={helper.verificationStatus || "pending"} />
        </div>
        <Badge idChecked={helper.badges?.idChecked} vouched={helper.badges?.vouched} />
        <p className="text-xs text-slate-500">
          {t("auth.username")}: {helper.user?.username} • {t("admin.phone")}: {helper.user?.phone || t("common.na")}
        </p>
        <p className="text-sm text-slate-700">{helper.bio || t("admin.noBio")}</p>
        <p className="text-xs text-slate-600">
          {t("helpers.skillsLabel")}: {(helper.skills || []).map((s) => t(`skills.${s}`, s)).join(", ")} •{" "}
          {t("helpers.expectedLabel")}: {formatINR(helper.expectedMonthlyPay)}/{t("common.mo")}
        </p>
        <button
          type="button"
          onClick={toggleStatus}
          className="mt-3 min-h-[42px] rounded-xl border border-slate-300 px-4 text-xs font-bold"
        >
          {helper.user?.status === "suspended" ? t("admin.activateAccount") : t("admin.suspendAccount")}
        </button>
      </div>
    </div>
  );
};
