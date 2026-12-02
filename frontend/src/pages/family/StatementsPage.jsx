import { useEffect, useState } from "react";
import { listStatements } from "../../api/payment";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const StatementsPage = () => {
  const [statements, setStatements] = useState([]);

  useEffect(() => {
    listStatements().then((res) => setStatements(res.data?.data?.statements || [])).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Statements & Payments</h1>
      <div className="mt-4 space-y-3">
        {statements.map((s) => (
          <div key={s._id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{s.month}</span>
              <StatusChip status={s.status} />
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Valid Days: {s.validDays} • Total Due: {formatINR(s.totalDue)}
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-800">
              Paid: {formatINR(s.totalPaid)} • Pending: {formatINR(s.pending)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};