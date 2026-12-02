import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { leaveEngagement } from "../../api/engagement";

const REASONS = ["Health", "Family issue", "Distance", "Payment issue", "Safety", "Other"];

export const LeavePage = () => {
  const { engagementId } = useParams();
  const [reason, setReason] = useState(REASONS[0]);
  const navigate = useNavigate();

  const handleLeave = async (e) => {
    e.preventDefault();
    try {
      await leaveEngagement(engagementId, reason);
      toast.success("Left arrangement");
      navigate("/helper/schedule");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6 pb-24">
      <form onSubmit={handleLeave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-xl font-bold text-slate-900">Leave Work</h1>
        <select value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-[48px] w-full rounded-xl border border-slate-300 px-3">
          {REASONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#DC2626] font-bold text-white">
          Confirm Leave
        </button>
      </form>
    </div>
  );
};