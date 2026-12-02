import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { listRequests } from "../../api/helper";
import { listEngagements } from "../../api/engagement";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const RequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [engagements, setEngagements] = useState([]);

  useEffect(() => {
    Promise.all([listRequests(), listEngagements()])
      .then(([rRes, eRes]) => {
        setRequests(rRes.data?.data?.requests || []);
        setEngagements(eRes.data?.data?.engagements || []);
      })
      .catch((err) => toast.error(err.message));
  }, []);

  const findEngagementForHelper = (helperId) =>
    engagements.find((e) => (e.helper?._id || e.helper) === helperId);

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Select Requests</h1>
      <div className="mt-4 space-y-3">
        {requests.map((r) => {
          const eng = findEngagementForHelper(r.helper?._id || r.helper);
          return (
            <div key={r._id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{r.helper?.name || "Helper"}</span>
                <StatusChip status={r.status} />
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Tasks: {(r.tasksRequested || []).join(", ")} • Offer: {formatINR(r.offeredPay)}
              </p>
              {eng && (
                <Link
                  to={`/family/chat/${eng._id}`}
                  className="mt-3 inline-flex min-h-[42px] items-center rounded-xl bg-[#0F766E] px-4 text-xs font-bold text-white"
                >
                  Open Trial Chat & Offer Box
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};