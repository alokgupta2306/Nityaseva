import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAdminVisits } from "../../api/admin";
import { formatKolkataDateTime } from "../../utils/format";

export const VisitsLogPage = () => {
  const [list, setList] = useState([]);

  useEffect(() => {
    getAdminVisits()
      .then((r) => setList(r.data?.data?.visits || []))
      .catch((err) => toast.error(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">Visits Log</h1>
      {list.map((v) => (
        <div key={v._id} className="rounded-2xl border border-slate-200 bg-white p-4 text-xs">
          <p className="text-sm font-bold text-slate-900">
            {v.date} — {v.helper?.name || "Helper"} @ {v.family?.name || "Family"}
          </p>
          <p className="mt-1 text-slate-600">
            Distance: {v.distanceMeters}m • Valid: {String(v.valid)} • Scan:{" "}
            {formatKolkataDateTime(v.scanAt)}
            {v.closedAt ? ` • Closed: ${formatKolkataDateTime(v.closedAt)}` : " • Open"}
          </p>
        </div>
      ))}
    </div>
  );
};