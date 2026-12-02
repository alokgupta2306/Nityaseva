import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { searchNearbyHelpers } from "../../api/family";
import { HelperCard } from "../../components/HelperCard";
import { EmptyState } from "../../components/EmptyState";

export const HelpersPage = () => {
  const { t } = useTranslation();
  const [skill, setSkill] = useState("");
  const [helpers, setHelpers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    searchNearbyHelpers(skill ? { skill } : {})
      .then((res) => {
        if (active) setHelpers(res.data?.data?.helpers || []);
      })
      .catch((err) => {
        if (active) toast.error(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [skill]);

  const sortedHelpers = useMemo(() => {
    return [...helpers].sort(
      (a, b) =>
        (a.distanceMeters ?? Number.POSITIVE_INFINITY) -
          (b.distanceMeters ?? Number.POSITIVE_INFINITY) ||
        (b.ratingAvg || 0) - (a.ratingAvg || 0)
    );
  }, [helpers]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 pb-24">
      <div className="flex items-baseline justify-between gap-2">
        <h1 className="text-2xl font-bold text-slate-900">{t("helpers.title")}</h1>
        <span className="text-xs font-medium text-slate-500">{t("helpers.sortedNearest")}</span>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {["", "cooking", "utensils", "cleaning"].map((s) => (
          <button
            key={s || "all"}
            type="button"
            onClick={() => {
              setLoading(true);
              setSkill(s);
            }}
            className={`min-h-[40px] shrink-0 rounded-full px-4 text-xs font-bold ${
              skill === s ? "bg-[#0F766E] text-white" : "border border-slate-200 bg-white text-slate-700"
            }`}
          >
            {s ? t(`skills.${s}`) : t("helpers.allSkills")}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-600">{t("helpers.searching")}</p>
      ) : sortedHelpers.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title={t("helpers.noneFoundTitle")}
            subtitle={t("helpers.noneFoundSubtitle")}
            action={
              <Link to="/family/setup" className="rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-bold text-white">
                {t("helpers.updateLocation")}
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {sortedHelpers.map((h, idx) => (
            <HelperCard
              key={h._id}
              helper={h}
              isNearest={idx === 0 && h.distanceMeters != null}
            />
          ))}
        </div>
      )}
    </div>
  );
};
