import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Badge } from "./Badge";
import { StarRating } from "./StarRating";
import { formatDistance, formatINR } from "../utils/format";

export const HelperCard = ({ helper, isNearest = false }) => {
  const { t } = useTranslation();
  if (!helper) return null;

  return (
    <Link
      to={`/family/helpers/${helper._id}`}
      className={`block rounded-2xl border bg-white p-4 shadow-sm transition hover:border-[#0F766E] ${
        isNearest ? "border-[#0F766E] ring-1 ring-[#0F766E]/20" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">{helper.name}</h2>
            {isNearest && (
              <span className="rounded-full bg-[#0F766E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                {t("helpers.nearest")}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <StarRating value={helper.ratingAvg || 0} size="sm" />
            <span className="text-xs font-semibold text-slate-600">
              {helper.ratingAvg ? `${helper.ratingAvg} (${helper.ratingCount || 0})` : t("helpers.new")}
            </span>
          </div>
        </div>
        {helper.distanceMeters != null && (
          <span className="shrink-0 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-[#0F766E]">
            {formatDistance(helper.distanceMeters, t)}
          </span>
        )}
      </div>

      <div className="mt-2.5">
        <Badge idChecked={helper.badges?.idChecked} vouched={helper.badges?.vouched} />
      </div>

      <p className="mt-2.5 text-xs font-semibold text-slate-700">
        {t("helpers.skillsLabel")}:{" "}
        {(helper.skills || []).map((s) => t(`skills.${s}`, s)).join(", ") || t("helpers.general")}
      </p>
      <p className="mt-1 text-xs text-slate-600">
        {t("helpers.expectedLabel")}:{" "}
        <strong className="text-slate-800">{formatINR(helper.expectedMonthlyPay)}</strong>/{t("common.mo")}
      </p>

      {helper.nearbyHomesCount > 0 && (
        <p className="mt-2.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
          {t("helpers.servesNearby", { count: helper.nearbyHomesCount })}
          {helper.nearbySocietyHint ? ` (${helper.nearbySocietyHint})` : ""}
        </p>
      )}
    </Link>
  );
};
