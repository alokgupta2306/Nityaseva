import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { rateHelper } from "../../api/family";

export const RatePage = () => {
  const { t } = useTranslation();
  const { engagementId } = useParams();
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await rateHelper({ engagementId, stars: Number(stars), comment });
      toast.success(t("rate.submitted"));
      navigate("/family/home");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6 pb-24">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <h1 className="text-xl font-bold text-slate-900">{t("rate.title")}</h1>
        <div>
          <label className="block text-sm font-semibold">{t("rate.starsLabel")}</label>
          <select value={stars} onChange={(e) => setStars(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3">
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} ★</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold">{t("rate.commentLabel")}</label>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} className="mt-1 min-h-[84px] w-full rounded-xl border border-slate-300 p-3" />
        </div>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          {t("rate.submit")}
        </button>
      </form>
    </div>
  );
};
