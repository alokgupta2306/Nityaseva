import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import {
  getVerifications,
  getVerificationDetail,
  decideVerification,
  deleteVerification,
} from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";

export const VerificationsPage = () => {
  const { t } = useTranslation();
  const [list, setList] = useState([]);
  const [selected, setSelected] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const load = () => {
    getVerifications("pending")
      .then((res) => setList(res.data?.data?.verifications || []))
      .catch(() => {});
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
      await decideVerification(id, {
        decision,
        rejectReason: rejectReason || t("admin.rejectReasonDefault"),
      });
      toast.success(
        decision === "approve" ? t("admin.verificationApproved") : t("admin.verificationRejected")
      );
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const removeVerification = async (id) => {
    if (!window.confirm("Delete this verification and its ID photo and selfie permanently?")) return;
    try {
      await deleteVerification(id);
      toast.success("Verification deleted");
      setSelected(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.verificationsQueue")}</h1>
      {list.map((v) => (
        <div
          key={v._id}
          className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div>
            <p className="font-bold">{v.helper?.name || t("helper")}</p>
            <p className="text-xs text-slate-500">
              {v.idType} • {t("admin.phone")}: {v.helper?.user?.phone || t("common.na")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusChip status={v.status} />
            <button
              type="button"
              onClick={() => openDetail(v._id)}
              className="rounded-xl bg-[#0F766E] px-3 py-2 text-xs font-bold text-white"
            >
              {t("admin.review")}
            </button>
            <button
              type="button"
              onClick={() => removeVerification(v._id)}
              className="rounded-xl border border-red-300 px-3 py-2 text-xs font-bold text-red-600"
            >
              Delete
            </button>
          </div>
        </div>
      ))}

      {selected && (
        <div className="space-y-4 rounded-2xl border-2 border-[#0F766E] bg-white p-5">
          <h2 className="text-lg font-bold">
            {t("admin.review")}: {selected.verification?.helper?.name}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs font-semibold">{t("verify.idPhoto")}</p>
              <img
                src={selected.signedUrls?.idPhotoUrl}
                alt={t("verify.idPhoto")}
                className="max-h-56 rounded-xl border object-contain"
              />
            </div>
            <div>
              <p className="mb-1 text-xs font-semibold">{t("verify.liveSelfie")}</p>
              <img
                src={selected.signedUrls?.selfieUrl}
                alt={t("verify.liveSelfie")}
                className="max-h-56 rounded-xl border object-contain"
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
              onClick={() => handleDecision(selected.verification._id, "approve")}
              className="min-h-[46px] flex-1 rounded-xl bg-[#16A34A] font-bold text-white"
            >
              {t("admin.approve")}
            </button>
            <button
              type="button"
              onClick={() => handleDecision(selected.verification._id, "reject")}
              className="min-h-[46px] flex-1 rounded-xl bg-[#DC2626] font-bold text-white"
            >
              {t("admin.reject")}
            </button>
            <button
              type="button"
              onClick={() => removeVerification(selected.verification._id)}
              className="min-h-[46px] rounded-xl border border-red-300 px-4 font-bold text-red-600"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};