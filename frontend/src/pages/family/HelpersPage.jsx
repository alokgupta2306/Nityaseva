import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { searchNearbyHelpers } from "../../api/family";
import { Badge } from "../../components/Badge";
import { EmptyState } from "../../components/EmptyState";
import { formatDistance, formatINR } from "../../utils/format";

export const HelpersPage = () => {
  const [skill, setSkill] = useState("");
  const [helpers, setHelpers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHelpers = async (selectedSkill = skill) => {
    setLoading(true);
    try {
      const res = await searchNearbyHelpers(selectedSkill ? { skill: selectedSkill } : {});
      setHelpers(res.data?.data?.helpers || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHelpers(skill);
  }, [skill]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Nearby Helpers</h1>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {["", "cooking", "utensils", "cleaning"].map((s) => (
          <button
            key={s || "all"}
            type="button"
            onClick={() => setSkill(s)}
            className={`min-h-[40px] shrink-0 rounded-full px-4 text-xs font-bold capitalize ${
              skill === s ? "bg-[#0F766E] text-white" : "border border-slate-200 bg-white text-slate-700"
            }`}
          >
            {s || "All skills"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-600">Searching nearby...</p>
      ) : helpers.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No approved helpers found nearby"
            subtitle="Check your home pin in Family Setup or broaden filters."
            action={
              <Link to="/family/setup" className="rounded-xl bg-[#0F766E] px-4 py-2 text-sm font-bold text-white">
                Update Home Location
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 flex gap-4 overflow-x-auto snap-x pb-3">
          {helpers.map((h) => (
            <Link
              key={h._id}
              to={`/family/helpers/${h._id}`}
              className="w-72 shrink-0 snap-start rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#0F766E]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">{h.name}</h2>
                <span className="text-xs font-bold text-[#0F766E]">{formatDistance(h.distanceMeters)}</span>
              </div>
              <div className="mt-2">
                <Badge idChecked={h.badges?.idChecked} vouched={h.badges?.vouched} />
              </div>
              <p className="mt-2 text-xs font-semibold capitalize text-slate-700">
                Skills: {(h.skills || []).join(", ")}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Expected: {formatINR(h.expectedMonthlyPay)}/mo • ★ {h.ratingAvg || "New"}
              </p>
              {h.nearbyHomesCount > 0 && (
                <p className="mt-2 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                  Serves {h.nearbyHomesCount} nearby {h.nearbyHomesCount === 1 ? "home" : "homes"}
                  {h.nearbySocietyHint ? ` (${h.nearbySocietyHint})` : ""}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};