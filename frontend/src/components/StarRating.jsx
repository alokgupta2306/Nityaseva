import { Star } from "lucide-react";

export const StarRating = ({ value = 0, onChange = null, size = "md" }) => {
  const iconCls = size === "sm" ? "h-4 w-4" : "h-6 w-6";

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((num) => {
        const filled = num <= Math.round(Number(value));
        const starEl = (
          <Star
            key={num}
            className={`${iconCls} ${
              filled ? "fill-[#F59E0B] text-[#F59E0B]" : "text-slate-300"
            }`}
          />
        );

        if (!onChange) return starEl;

        return (
          <button
            key={num}
            type="button"
            onClick={() => onChange(num)}
            aria-label={`Rate ${num} stars`}
            className="min-h-[40px] min-w-[40px] rounded-lg p-1 hover:bg-amber-50"
          >
            {starEl}
          </button>
        );
      })}
    </div>
  );
};