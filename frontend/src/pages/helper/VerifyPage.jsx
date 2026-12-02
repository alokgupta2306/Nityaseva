import { useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { sendPhoneOtp, verifyPhoneOtp, submitVerification } from "../../api/helper";
import { LiveSelfie } from "../../components/LiveSelfie";

export const VerifyPage = () => {
  const { t } = useTranslation();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [idType, setIdType] = useState("");
  const [idPhoto, setIdPhoto] = useState(null);
  const [selfie, setSelfie] = useState(null);

  const effectiveIdType = idType.trim() || t("verify.defaultIdType");

  const handleSendOtp = async () => {
    try {
      await sendPhoneOtp(phone);
      toast.success(t("verify.otpSent"));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      await verifyPhoneOtp(phone, code);
      toast.success(t("verify.phoneVerified"));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSubmitDocs = async (e) => {
    e.preventDefault();
    if (!idPhoto || !selfie) return toast.error(t("verify.missingPhotos"));
    try {
      const fd = new FormData();
      fd.append("idType", effectiveIdType);
      fd.append("idPhoto", idPhoto);
      fd.append("selfie", selfie);
      await submitVerification(fd);
      toast.success(t("verify.submittedToast"));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">{t("verify.title")}</h1>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-sm font-bold">{t("verify.step1")}</p>
        <div className="flex gap-2">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t("verify.mobilePlaceholder")}
            className="min-h-[46px] flex-1 rounded-xl border border-slate-300 px-3"
          />
          <button
            type="button"
            onClick={handleSendOtp}
            className="min-h-[46px] rounded-xl bg-[#0F766E] px-4 text-xs font-bold text-white"
          >
            {t("verify.sendOtp")}
          </button>
        </div>
        <div className="flex gap-2">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t("verify.otpPlaceholder")}
            className="min-h-[46px] flex-1 rounded-xl border border-slate-300 px-3"
          />
          <button
            type="button"
            onClick={handleVerifyOtp}
            className="min-h-[46px] rounded-xl bg-slate-800 px-4 text-xs font-bold text-white"
          >
            {t("verify.verify")}
          </button>
        </div>
      </div>

      <form
        onSubmit={handleSubmitDocs}
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <p className="text-sm font-bold">{t("verify.step2")}</p>
        <p className="text-xs text-slate-600">{t("verify.aadhaarHint")}</p>
        <input
          value={idType}
          onChange={(e) => setIdType(e.target.value)}
          placeholder={t("verify.defaultIdType")}
          className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm placeholder:text-slate-300"
        />
        <div>
          <label className="block text-xs font-semibold">{t("verify.idPhoto")}</label>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => setIdPhoto(e.target.files?.[0] || null)}
            className="mt-1 text-xs"
          />
        </div>
        <LiveSelfie label={t("verify.liveSelfie")} file={selfie} onChange={setSelfie} />
        <button
          type="submit"
          className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white"
        >
          {t("verify.submitReview")}
        </button>
      </form>
    </div>
  );
};