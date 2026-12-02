import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  getAdminEngagements,
  updateAdminEngagement,
  deleteEngagement,
} from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const EngagementsPage = () => {
  const { t } = useTranslation();
  const [list, setList] = useState([]);

  const load = () => {
    getAdminEngagements()
      .then((r) => setList(r.data?.data?.engagements || []))
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (id, status) => {
    try {
      await updateAdminEngagement(id, { status });
      toast.success(t("admin.engagementSet", { status: t(`statuses.${status}`, status) }));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeEngagement = async (id) => {
    if (!window.confirm("Delete this engagement permanently?")) return;
    try {
      await deleteEngagement(id);
      toast.success("Engagement deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.engagementsTitle")}</h1>
      {list.map((e) => (
        <div key={e._id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-slate-900">
              {e.family?.name || t("family")} ↔ {e.helper?.name || t("helper")}
            </p>
            <StatusChip status={e.status} />
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {t("familyHome.monthlyFee")}: {formatINR(e.monthlyFee)}
          </p>
          {e.status !== "ended" && (
            <div className="mt-3 flex gap-2">
              {e.status !== "active" && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(e._id, "active")}
                  className="min-h-[38px] rounded-xl bg-[#16A34A] px-3 text-xs font-bold text-white"
                >
                  {t("admin.markActive")}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleStatusChange(e._id, "ended")}
                className="min-h-[38px] rounded-xl border border-red-300 px-3 text-xs font-bold text-red-700"
              >
                {t("admin.end")}
              </button>
            </div>
          )}
          {["ended", "cancelled"].includes(e.status) && (
            <div className="mt-3">
              <button
                type="button"
                onClick={() => removeEngagement(e._id)}
                className="min-h-[38px] rounded-xl border border-red-300 px-3 text-xs font-bold text-red-600"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};