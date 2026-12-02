import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminVisits, deleteVisit } from "../../api/admin";
import { formatDistance, formatKolkataDateTime } from "../../utils/format";

export const VisitsLogPage = () => {
  const { t } = useTranslation();
  const [list, setList] = useState([]);

  const load = () => {
    getAdminVisits()
      .then((r) => setList(r.data?.data?.visits || []))
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const removeVisit = async (id) => {
    if (!window.confirm("Delete this visit record permanently?")) return;
    try {
      await deleteVisit(id);
      toast.success("Visit deleted");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.visitsLogTitle")}</h1>
      {list.map((v) => (
        <div key={v._id} className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
          <p className="text-sm font-bold text-slate-900">
            {v.date} — {v.helper?.name || t("helper")} @ {v.family?.name || t("family")}
          </p>
          <p className="mt-1 text-slate-600">
            {t("admin.distance")}: {formatDistance(v.distanceMeters, t)} •{" "}
            {v.valid ? t("statuses.valid") : t("statuses.invalid")} • {t("admin.scanLabel")}:{" "}
            {formatKolkataDateTime(v.scanAt)}
            {v.closedAt
              ? ` • ${t("admin.closedLabel")}: ${formatKolkataDateTime(v.closedAt)}`
              : ` • ${t("attendance.openVisit")}`}
          </p>
          {v.closedAt && (
            <button
              type="button"
              onClick={() => removeVisit(v._id)}
              className="mt-2 min-h-[36px] rounded-xl border border-red-300 px-3 text-xs font-bold text-red-600"
            >
              Delete
            </button>
          )}
        </div>
      ))}
    </div>
  );
};