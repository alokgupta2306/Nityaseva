import { useState } from "react";
import toast from "react-hot-toast";
import { sendPhoneOtp, verifyPhoneOtp, submitVerification } from "../../api/helper";

export const VerifyPage = () => {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [idType, setIdType] = useState("Aadhaar (first 8 digits covered)");
  const [idPhoto, setIdPhoto] = useState(null);
  const [selfie, setSelfie] = useState(null);

  const handleSendOtp = async () => {
    try {
      await sendPhoneOtp(phone);
      toast.success("OTP sent (check server terminal in dev mode)");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleVerifyOtp = async () => {
    try {
      await verifyPhoneOtp(phone, code);
      toast.success("Phone verified");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSubmitDocs = async (e) => {
    e.preventDefault();
    if (!idPhoto || !selfie) return toast.error("Select both ID photo and selfie");
    try {
      const fd = new FormData();
      fd.append("idType", idType);
      fd.append("idPhoto", idPhoto);
      fd.append("selfie", selfie);
      await submitVerification(fd);
      toast.success("Verification submitted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Helper Verification</h1>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-sm font-bold">1. Phone OTP</p>
        <div className="flex gap-2">
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number" className="min-h-[46px] flex-1 rounded-xl border border-slate-300 px-3" />
          <button type="button" onClick={handleSendOtp} className="min-h-[46px] rounded-xl bg-[#0F766E] px-4 text-xs font-bold text-white">
            Send OTP
          </button>
        </div>
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit OTP" className="min-h-[46px] flex-1 rounded-xl border border-slate-300 px-3" />
          <button type="button" onClick={handleVerifyOtp} className="min-h-[46px] rounded-xl bg-slate-800 px-4 text-xs font-bold text-white">
            Verify
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmitDocs} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-sm font-bold">2. ID Document & Selfie</p>
        <p className="text-xs text-slate-600">If using Aadhaar, cover the first 8 digits before capturing the photo.</p>
        <input value={idType} onChange={(e) => setIdType(e.target.value)} className="min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm" />
        <div>
          <label className="block text-xs font-semibold">ID Photo</label>
          <input type="file" accept="image/*" capture="environment" onChange={(e) => setIdPhoto(e.target.files?.[0] || null)} className="mt-1 text-xs" />
        </div>
        <div>
          <label className="block text-xs font-semibold">Live Selfie</label>
          <input type="file" accept="image/*" capture="user" onChange={(e) => setSelfie(e.target.files?.[0] || null)} className="mt-1 text-xs" />
        </div>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          Submit for Admin Review
        </button>
      </form>
    </div>
  );
};