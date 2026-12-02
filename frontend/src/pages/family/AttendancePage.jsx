import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { listVisits, disputeVisit } from "../../api/visit";
import { formatKolkataDateTime } from "../../utils/format";

export const AttendancePage = () => {
  const { engagementId } = useParams();
  const [visits, setVisits] = useState([]);

  const load = () => {
    listVisits({ engagementId })
      .then((res) => setVisits(res.data?.data?.visits || []))
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, [engagementId]);

  const handleDispute = async (visitId) => {
    try {
      await disputeVisit(visitId, "Disputed attendance within 48 hours");
      toast.success("Dispute submitted for admin review");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Attendance Log</h1>
      <div className="mt-4 space-y-3">
        {visits.map((v) => (
          <div key={v._id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{v.date}</span>
              <span className="text-xs font-semibold text-slate-600">
                {v.valid ? "Valid" : "Invalid"} • {v.distanceMeters}m
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              In: {formatKolkataDateTime(v.scanAt)} {v.closedAt ? `• Out: ${formatKolkataDateTime(v.closedAt)}` : "• Open"}
            </p>
            {v.disputeStatus === "none" ? (
              <button
                type="button"
                onClick={() => handleDispute(v._id)}
                className="mt-3 min-h-[40px] rounded-xl border border-amber-400 px-3 text-xs font-bold text-amber-800"
              >
                Dispute (within 48h)
              </button>
            ) : (
              <p className="mt-2 text-xs font-semibold capitalize text-amber-700">Dispute: {v.disputeStatus}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};