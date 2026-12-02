import { useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { hideRating } from "../../api/admin";

export const RatingsModPage = () => {
  const { t } = useTranslation();
  const [ratingId, setRatingId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleHide = async (e) => {
    e.preventDefault();
    if (!ratingId.trim()) return;
    setSubmitting(true);
    try {
      await hideRating(ratingId.trim());
      toast.success(t("admin.ratingHidden"));
      setRatingId("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.ratingsModTitle")}</h1>
      <p className="mt-1 text-xs text-slate-600">{t("admin.ratingsModDesc")}</p>
      <form
        onSubmit={handleHide}
        className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div>
          <label className="block text-xs font-semibold">{t("admin.ratingId")}</label>
          <input
            required
            value={ratingId}
            onChange={(e) => setRatingId(e.target.value)}
            placeholder={t("admin.ratingIdPlaceholder")}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 font-mono text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[46px] w-full rounded-xl bg-[#DC2626] font-bold text-white"
        >
          {submitting ? t("admin.hiding") : t("admin.hideRating")}
        </button>
      </form>
    </div>
  );
};
