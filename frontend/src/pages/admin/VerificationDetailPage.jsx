import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getVerificationDetail, decideVerification } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";

export const VerificationDetailPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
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
      await decideVerification(id, {
        decision,
        rejectReason: rejectReason || t("admin.rejectReasonDefault"),
      });
      toast.success(
        decision === "approve" ? t("admin.verificationApproved") : t("admin.verificationRejected")
      );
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
        <p className="text-sm text-slate-600">{t("admin.loadingVerification")}</p>
      </div>
    );
  }

  const { verification, signedUrls } = data;

  return (
    <div className="mx-auto max-w-2xl space-y-4 px-4 py-6">
      <Link to="/admin/verifications" className="inline-block text-xs font-bold text-[#0F766E]">
        {t("common.backToQueue")}
      </Link>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {verification?.helper?.name || t("helper")}
            </h1>
            <p className="text-xs text-slate-500">
              {t("admin.idType")}: {verification?.idType} • {t("admin.phone")}: {verification?.helper?.user?.phone || t("common.na")}
            </p>
          </div>
          <StatusChip status={verification?.status || "pending"} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-semibold">{t("admin.idDocument")}</p>
            <img
              src={signedUrls?.idPhotoUrl}
              alt={t("admin.idDocument")}
              className="max-h-64 w-full rounded-xl border object-contain"
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold">{t("verify.liveSelfie")}</p>
            <img
              src={signedUrls?.selfieUrl}
              alt={t("verify.liveSelfie")}
              className="max-h-64 w-full rounded-xl border object-contain"
            />
          </div>
        </div>

        <input
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder={t("admin.rejectReasonPlaceholder")}
          className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
        />

        <div className="flex gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDecision("approve")}
            className="min-h-[46px] flex-1 rounded-xl bg-[#16A34A] font-bold text-white"
          >
            {t("admin.approve")}
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleDecision("reject")}
            className="min-h-[46px] flex-1 rounded-xl bg-[#DC2626] font-bold text-white"
          >
            {t("admin.reject")}
          </button>
        </div>
      </div>
    </div>
  );
};
