import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminDisputes, decideDispute } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";

export const DisputesPage = () => {
  const { t } = useTranslation();
  const [disputes, setDisputes] = useState([]);

  const load = () => {
    getAdminDisputes().then((res) => setDisputes(res.data?.data?.disputes || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const resolve = async (id, decision) => {
    try {
      await decideDispute(id, { decision, decisionNotes: `Admin marked ${decision}` });
      toast.success(t("admin.disputeUpdated", { decision: t(`statuses.${decision}`, decision) }));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.disputesTitle")}</h1>
      {disputes.map((d) => (
        <div key={d._id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-bold capitalize">
              {d.targetType} {t("admin.disputeSuffix")}
            </span>
            <StatusChip status={d.status} />
          </div>
          <p className="mt-1 text-sm text-slate-700">{d.reason}</p>
          {d.status === "open" && (
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => resolve(d._id, "upheld")} className="rounded-xl bg-[#16A34A] px-3 py-2 text-xs font-bold text-white">
                {t("admin.upholdInvalid")}
              </button>
              <button type="button" onClick={() => resolve(d._id, "rejected")} className="rounded-xl bg-[#DC2626] px-3 py-2 text-xs font-bold text-white">
                {t("admin.rejectDispute")}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
