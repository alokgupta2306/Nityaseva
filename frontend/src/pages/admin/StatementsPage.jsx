import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAdminStatements } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const StatementsPage = () => {
  const [list, setList] = useState([]);

  useEffect(() => {
    getAdminStatements()
      .then((r) => setList(r.data?.data?.statements || []))
      .catch((err) => toast.error(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">Monthly Statements</h1>
      {list.length === 0 ? (
        <p className="rounded-2xl border bg-white p-5 text-sm text-slate-600">
          No statements generated yet.
        </p>
      ) : (
        list.map((s) => (
          <div
            key={s._id}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
          >
            <div>
              <p className="font-bold text-slate-900">{s.month}</p>
              <p className="mt-1 text-xs text-slate-600">
                Valid Days: {s.validDays} • Due: {formatINR(s.totalDue)} • Paid:{" "}
                {formatINR(s.totalPaid)} • Pending: {formatINR(s.pending)}
              </p>
            </div>
            <StatusChip status={s.status} />
          </div>
        ))
      )}
    </div>
  );
};