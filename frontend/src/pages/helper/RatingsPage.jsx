import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getMyRatings } from "../../api/helper";

export const RatingsPage = () => {
  const { t } = useTranslation();
  const [data, setData] = useState({ ratings: [], ratingAvg: 0, ratingCount: 0 });

  useEffect(() => {
    getMyRatings().then((res) => setData(res.data?.data || { ratings: [], ratingAvg: 0, ratingCount: 0 })).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">{t("ratings.title")}</h1>
      <p className="mt-1 text-sm font-semibold text-[#0F766E]">
        {t("ratings.average")}: ★ {data.ratingAvg || 0} ({data.ratingCount || 0} {t("ratings.reviews")})
      </p>
      <div className="mt-4 space-y-3">
        {(data.ratings || []).map((r) => (
          <div key={r._id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-bold text-slate-900">{r.stars} ★</p>
            {r.comment && <p className="mt-1 text-sm text-slate-700">{r.comment}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};
