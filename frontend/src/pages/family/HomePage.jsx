import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listEngagements } from "../../api/engagement";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const HomePage = () => {
  const [engagements, setEngagements] = useState([]);

  useEffect(() => {
    listEngagements().then((res) => setEngagements(res.data?.data?.engagements || [])).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Helper</h1>
        <Link to="/family/helpers" className="rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-bold text-white">
          Find Helper
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {engagements.map((eng) => (
          <div key={eng._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">{eng.helper?.name || "Helper"}</h2>
              <StatusChip status={eng.status} />
            </div>
            <p className="mt-1 text-xs text-slate-600">Monthly Fee: {formatINR(eng.monthlyFee)}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              <Link to={`/family/qr/${eng._id}`} className="min-h-[42px] rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-bold text-white">
                Show QR
              </Link>
              <Link to={`/family/attendance/${eng._id}`} className="min-h-[42px] rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700">
                Attendance
              </Link>
              <Link to={`/family/rate/${eng._id}`} className="min-h-[42px] rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700">
                Rate
              </Link>
              <Link to={`/family/end/${eng._id}`} className="min-h-[42px] rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700">
                End / Notice
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};