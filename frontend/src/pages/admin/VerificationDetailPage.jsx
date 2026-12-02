import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getVerificationDetail, decideVerification } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";

export const VerificationDetailPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [rejectReason, setRejectReason] = useState("Blurred photo");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getVerificationDetail(id)
      .then((res) => setData(res.data?.data || null))
      .catch((err) => toast.error(err.message));
  }, [id]);

  const handleDecision = async (decision) => {
    setSubmitting(true);
    try {
      await decideVerification(id, { decision, rejectReason });
      toast.success(`Verification ${decision}d`);
      navigate("/admin/verifications");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <p className="text-sm text-slate-600">Loading verification record...</p>
      </div>
    );
  }

  const { verification, signedUrls } = data;

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <Link to="/admin/verifications" className="inline-block text-xs font-bold text-[#0F766E]">
        ← Back to Queue
      </Link>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {verification?.helper?.name || "Helper"}
            </h1>
            <p className="text-xs text-slate-500">
              ID Type: {verification?.idType} • Phone: {verification?.helper?.user?.phone || "N/A"}
            </p>
          </div>
          <StatusChip status={verification?.status || "pending"} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">ID Document</p>
            <img
              src={signedUrls?.idPhotoUrl}
              alt="ID Document"
              className="max-h-64 w-full rounded-xl border object-contain"
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">Live Selfie</p>
            <img
              src={signedUrls?.selfieUrl}
              alt="Live Selfie"
              className="max-h-64 w-full rounded-xl border object-contain"
            />
          </div>
        </div>

        <input
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="Rejection reason (required if rejecting)"
          className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
        />

        <div className="flex gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDecision("approve")}
            className="min-h-[46px] flex-1 rounded-xl bg-[#16A34A] font-bold text-white"
          >
            Approve
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDecision("reject")}
            className="min-h-[46px] flex-1 rounded-xl bg-[#DC2626] font-bold text-white"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
};