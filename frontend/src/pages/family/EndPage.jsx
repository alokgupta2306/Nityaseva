import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { endEngagement } from "../../api/engagement";

export const EndPage = () => {
  const { t } = useTranslation();
  const { engagementId } = useParams();
  const [reason, setReason] = useState("");
  const [immediate, setImmediate] = useState(false);
  const navigate = useNavigate();

  const handleEnd = async (e) => {
    e.preventDefault();
    try {
      await endEngagement(engagementId, { reason, immediate });
      toast.success(immediate ? t("endPage.endedToast") : t("endPage.noticeToast"));
      navigate("/family/home");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6 pb-24">
      <form onSubmit={handleEnd} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-xl font-bold text-slate-900">{t("endPage.title")}</h1>
        <div>
          <label className="block text-sm font-semibold">{t("endPage.reason")}</label>
          <input value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input type="checkbox" checked={immediate} onChange={(e) => setImmediate(e.target.checked)} />
          {t("endPage.immediateLabel")}
        </label>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#DC2626] font-bold text-white">
          {t("common.confirm")}
        </button>
      </form>
    </div>
  );
};
