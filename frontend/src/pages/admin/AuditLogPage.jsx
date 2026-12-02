import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAuditLogs } from "../../api/admin";
import { formatKolkataDateTime } from "../../utils/format";

export const AuditLogPage = () => {
  const { t } = useTranslation();
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    getAuditLogs()
      .then((r) => setLogs(r.data?.data?.logs || []))
      .catch((err) => toast.error(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-2.5 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.auditLogTitle")}</h1>
      {logs.length === 0 ? (
        <p className="rounded-2xl border bg-white p-5 text-sm text-slate-600">
          {t("admin.noAuditEntries")}
        </p>
      ) : (
        logs.map((l) => (
          <div key={l._id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
            <span className="font-bold text-[#0F766E]">{l.action}</span>{" "}
            <span className="text-slate-700">
              ({l.targetType}: {l.targetId}) — {l.admin?.username || "admin"}
            </span>
            <p className="mt-1 text-[11px] text-slate-400">{formatKolkataDateTime(l.at)}</p>
          </div>
        ))
      )}
    </div>
  );
};
