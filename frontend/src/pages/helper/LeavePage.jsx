import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { leaveEngagement } from "../../api/engagement";

const REASONS = [
  { value: "Health", key: "health" },
  { value: "Family issue", key: "familyIssue" },
  { value: "Distance", key: "distance" },
  { value: "Payment issue", key: "paymentIssue" },
  { value: "Safety", key: "safety" },
  { value: "Other", key: "other" },
];

export const LeavePage = () => {
  const { t } = useTranslation();
  const { engagementId } = useParams();
  const [reason, setReason] = useState(REASONS[0].value);
  const navigate = useNavigate();

  const handleLeave = async (e) => {
    e.preventDefault();
    try {
      await leaveEngagement(engagementId, reason);
      toast.success(t("leave.leftToast"));
      navigate("/helper/schedule");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6 pb-24">
      <form onSubmit={handleLeave} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-xl font-bold text-slate-900">{t("leave.title")}</h1>
        <select value={reason} onChange={(e) => setReason(e.target.value)} className="min-h-[48px] w-full rounded-xl border border-slate-300 px-3">
          {REASONS.map((r) => (
            <option key={r.value} value={r.value}>
              {t(`leave.reasons.${r.key}`)}
            </option>
          ))}
        </select>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#DC2626] font-bold text-white">
          {t("leave.confirmLeave")}
        </button>
      </form>
    </div>
  );
};
