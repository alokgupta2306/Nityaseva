import { Link } from "react-router-dom";
import { Badge } from "./Badge";
import { StarRating } from "./StarRating";
import { formatDistance, formatINR } from "../utils/format";

export const HelperCard = ({ helper }) => {
  if (!helper) return null;

  return (
    <Link
      to={`/family/helpers/${helper._id}`}
      className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#0F766E]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{helper.name}</h2>
          <div className="mt-0.5 flex items-center gap-1.5">
            <StarRating value={helper.ratingAvg || 0} size="sm" />
            <span className="text-xs font-semibold text-slate-600">
              {helper.ratingAvg ? `${helper.ratingAvg} (${helper.ratingCount || 0})` : "New"}
            </span>
          </div>
        </div>
        {helper.distanceMeters != null && (
          <span className="rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-[#0F766E]">
            {formatDistance(helper.distanceMeters)}
          </span>
        )}
      </div>

      <div className="mt-2.5">
        <Badge idChecked={helper.badges?.idChecked} vouched={helper.badges?.vouched} />
      </div>

      <p className="mt-2.5 text-xs font-semibold capitalize text-slate-700">
        Skills: {(helper.skills || []).join(", ") || "General"}
      </p>
      <p className="mt-1 text-xs text-slate-600">
        Expected: <strong className="text-slate-800">{formatINR(helper.expectedMonthlyPay)}</strong>/mo
      </p>

      {helper.nearbyHomesCount > 0 && (
        <p className="mt-2.5 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
          Serves {helper.nearbyHomesCount} nearby {helper.nearbyHomesCount === 1 ? "home" : "homes"}
          {helper.nearbySocietyHint ? ` (${helper.nearbySocietyHint})` : ""}
        </p>
      )}
    </Link>
  );
};