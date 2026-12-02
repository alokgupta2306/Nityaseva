import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getAdminHelpers, setUserStatus } from "../../api/admin";
import { Badge } from "../../components/Badge";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const HelperDetailPage = () => {
  const { id } = useParams();
  const [helper, setHelper] = useState(null);

  const load = () => {
    getAdminHelpers()
      .then((r) => {
        const all = r.data?.data?.helpers || [];
        setHelper(all.find((item) => String(item._id) === String(id)) || null);
      })
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleStatus = async () => {
    if (!helper?.user?._id) return;
    const nextStatus = helper.user.status === "suspended" ? "active" : "suspended";
    await setUserStatus(helper.user._id, nextStatus);
    toast.success(`Account ${nextStatus}`);
    load();
  };

  if (!helper) {
    return (
      <div className="mx-auto max-w-xl px-4 py-6">
        <p className="text-sm text-slate-600">Loading helper record...</p>
        <Link to="/admin/helpers" className="mt-3 inline-block text-xs font-bold text-[#0F766E]">
          ← Back to Helpers
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
      <Link to="/admin/helpers" className="inline-block text-xs font-bold text-[#0F766E]">
        ← Back to Helpers
      </Link>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{helper.name}</h1>
          <StatusChip status={helper.verificationStatus || "pending"} />
        </div>
        <Badge idChecked={helper.badges?.idChecked} vouched={helper.badges?.vouched} />
        <p className="text-xs text-slate-500">Username: {helper.user?.username} • Phone: {helper.user?.phone || "N/A"}</p>
        <p className="text-sm text-slate-700">{helper.bio || "No bio provided."}</p>
        <p className="text-xs text-slate-600">
          Skills: {(helper.skills || []).join(", ")} • Expected Pay: {formatINR(helper.expectedMonthlyPay)}/mo
        </p>
        <button
          type="button"
          onClick={toggleStatus}
          className="mt-3 min-h-[42px] rounded-xl border border-slate-300 px-4 text-xs font-bold"
        >
          {helper.user?.status === "suspended" ? "Activate Account" : "Suspend Account"}
        </button>
      </div>
    </div>
  );
};