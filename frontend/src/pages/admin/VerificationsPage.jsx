import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getVerifications, getVerificationDetail, decideVerification } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";

export const VerificationsPage = () => {
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [rejectReason, setRejectReason] = useState("Blurred photo");

  const load = () => {
    getVerifications("pending").then((res) => setList(res.data?.data?.verifications || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const openDetail = async (id) => {
    try {
      const res = await getVerificationDetail(id);
      setSelected(res.data?.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDecision = async (id, decision) => {
    try {
      await decideVerification(id, { decision, rejectReason });
      toast.success(`Verification ${decision}d`);
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">Verification Queue</h1>
      {list.map((v) => (
        <div key={v._id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
          <div>
            <p className="font-bold">{v.helper?.name || "Helper"}</p>
            <p className="text-xs text-slate-500">{v.idType} • Phone: {v.helper?.user?.phone || "N/A"}</p>
          </div>
          <div className="flex items-center gap-2">
            <StatusChip status={v.status} />
            <button type="button" onClick={() => openDetail(v._id)} className="rounded-xl bg-[#0F766E] px-3 py-2 text-xs font-bold text-white">
              Review
            </button>
          </div>
        </div>
      ))}

      {selected && (
        <div className="space-y-4 rounded-2xl border-2 border-[#0F766E] bg-white p-5">
          <h2 className="text-lg font-bold">Review: {selected.verification?.helper?.name}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-semibold">ID Photo</p>
              <img src={selected.signedUrls?.idPhotoUrl} alt="ID" className="max-h-56 rounded-xl border object-contain" />
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold">Live Selfie</p>
              <img src={selected.signedUrls?.selfieUrl} alt="Selfie" className="max-h-56 rounded-xl border object-contain" />
            </div>
          </div>
          <input value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Rejection reason (if rejecting)" className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm" />
          <div className="flex gap-2">
            <button type="button" onClick={() => handleDecision(selected.verification._id, "approve")} className="min-h-[46px] flex-1 rounded-xl bg-[#16A34A] font-bold text-white">
              Approve
            </button>
            <button type="button" onClick={() => handleDecision(selected.verification._id, "reject")} className="min-h-[46px] flex-1 rounded-xl bg-[#DC2626] font-bold text-white">
              Reject
            </button>
          </div>
        </div>
      )}
    </div>
  );
};