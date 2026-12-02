import { Calendar, Clock, IndianRupee, Hourglass } from "lucide-react";
import { useTranslation } from "react-i18next";
import { StatusChip } from "./StatusChip";
import { formatINR } from "../utils/format";

export const OfferBox = ({ offer, onRespond = null, disabled = false }) => {
  const { t } = useTranslation();
  if (!offer) return null;

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 text-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm font-bold text-[#0F766E]">
          <IndianRupee className="h-4 w-4" />
          <span>
            {t("chat.trialOffer")}: {formatINR(offer.amount)}
          </span>
        </div>
        <StatusChip status={offer.status || "pending"} />
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-slate-700">
        <div className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-slate-500" />
          <span>{offer.date || "—"}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-slate-500" />
          <span>{offer.startTime || "—"}</span>
        </div>
        <div className="flex items-center gap-1">
          <Hourglass className="h-3.5 w-3.5 text-slate-500" />
          <span>
            {offer.duration || 60} {t("common.min")}
          </span>
        </div>
      </div>

      {offer.status === "pending" && typeof onRespond === "function" && (
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRespond("accept")}
            className="min-h-[42px] flex-1 rounded-xl bg-[#16A34A] px-3 text-xs font-bold text-white disabled:opacity-50"
          >
            {t("chat.acceptOffer")}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRespond("reject")}
            className="min-h-[42px] flex-1 rounded-xl bg-[#DC2626] px-3 text-xs font-bold text-white disabled:opacity-50"
          >
            {t("chat.reject")}
          </button>
        </div>
      )}
    </div>
  );
};
