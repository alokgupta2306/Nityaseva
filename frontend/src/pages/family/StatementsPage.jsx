import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { listStatements } from "../../api/payment";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const StatementsPage = () => {
  const { t } = useTranslation();
  const [statements, setStatements] = useState([]);

  useEffect(() => {
    listStatements().then((res) => setStatements(res.data?.data?.statements || [])).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">{t("statements.familyTitle")}</h1>
      <div className="mt-4 space-y-3">
        {statements.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            {t("statements.empty")}
          </p>
        ) : (
          statements.map((s) => (
            <div key={s._id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{s.month}</span>
                <StatusChip status={s.status} />
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {t("statements.validDays")}: {s.validDays} • {t("statements.totalDue")}: {formatINR(s.totalDue)}
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-800">
                {t("statements.paid")}: {formatINR(s.totalPaid)} • {t("statements.pending")}: {formatINR(s.pending)}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
