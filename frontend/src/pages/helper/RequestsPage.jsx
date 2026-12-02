import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { listRequests, respondRequest } from "../../api/helper";
import { listEngagements } from "../../api/engagement";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const RequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [engagements, setEngagements] = useState([]);

  const load = () => {
    Promise.all([listRequests(), listEngagements()])
      .then(([rRes, eRes]) => {
        setRequests(rRes.data?.data?.requests || []);
        setEngagements(eRes.data?.data?.engagements || []);
      })
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleRespond = async (id, decision) => {
    try {
      await respondRequest(id, decision);
      toast.success(`Request ${decision}ed`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Incoming Requests</h1>
      <div className="mt-4 space-y-3">
        {requests.map((r) => {
          const eng = engagements.find((e) => (e.family?._id || e.family) === (r.family?._id || r.family));
          return (
            <div key={r._id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{r.family?.name || "Family"}</span>
                <StatusChip status={r.status} />
              </div>
              <p className="mt-1 text-xs text-slate-600">{r.family?.addressText} • Pay: {formatINR(r.offeredPay)}</p>
              {r.status === "sent" && (
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => handleRespond(r._id, "accept")} className="min-h-[42px] flex-1 rounded-xl bg-[#16A34A] text-xs font-bold text-white">
                    Accept
                  </button>
                  <button type="button" onClick={() => handleRespond(r._id, "decline")} className="min-h-[42px] flex-1 rounded-xl bg-[#DC2626] text-xs font-bold text-white">
                    Decline
                  </button>
                </div>
              )}
              {eng && (
                <Link to={`/helper/chat/${eng._id}`} className="mt-3 inline-flex min-h-[40px] items-center rounded-xl bg-[#0F766E] px-3 text-xs font-bold text-white">
                  Open Chat
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};