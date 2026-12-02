import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { listEngagements } from "../../api/engagement";
import { StatusChip } from "../../components/StatusChip";

export const SchedulePage = () => {
  const { t } = useTranslation();
  const [engagements, setEngagements] = useState([]);

  useEffect(() => {
    listEngagements().then((res) => setEngagements(res.data?.data?.engagements || [])).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">{t("schedule.title")}</h1>
      <div className="mt-4 space-y-3">
        {engagements.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            {t("schedule.empty")}
          </p>
        ) : (
          engagements.map((eng) => (
            <div key={eng._id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{eng.family?.name || t("family")}</span>
                <StatusChip status={eng.status} />
              </div>
              <p className="mt-1 text-xs text-slate-600">{eng.family?.addressText}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link to={`/helper/scan/${eng._id}`} className="min-h-[42px] rounded-xl bg-[#0F766E] px-3.5 py-2 text-xs font-bold text-white">
                  {t("schedule.scanQr")}
                </Link>
                <Link to={`/helper/chat/${eng._id}`} className="min-h-[42px] rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-semibold text-slate-700">
                  {t("schedule.chat")}
                </Link>
                <Link to={`/helper/leave/${eng._id}`} className="min-h-[42px] rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700">
                  {t("schedule.leaveWork")}
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
