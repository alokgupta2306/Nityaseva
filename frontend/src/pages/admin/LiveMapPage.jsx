import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getLiveVisits } from "../../api/admin";
import { useSocket } from "../../context/SocketContext";
import { LiveRouteMap } from "../../components/LiveRouteMap";
import { formatKolkataDateTime } from "../../utils/format";

export const LiveMapPage = () => {
  const { t } = useTranslation();
  const [live, setLive] = useState([]);
  const socket = useSocket();

  const load = () => {
    getLiveVisits().then((res) => setLive(res.data?.data?.live || [])).catch(() => {});
  };

  useEffect(() => {
    load();
    if (!socket) return;
    socket.on("location:ping", load);
    socket.on("visit:started", load);
    socket.on("visit:closed", load);
    return () => {
      socket.off("location:ping", load);
      socket.off("visit:started", load);
      socket.off("visit:closed", load);
    };
  }, [socket]);

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.liveVisitsTitle")}</h1>
      {live.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          {t("admin.noLiveVisits")}
        </p>
      ) : (
        live.map((item) => {
          const destCoords = item.destination?.coordinates || item.visit.family?.homeLocation?.coordinates;
          const workerCoords = item.lastLocation?.coordinates;
          return (
            <div key={item.visit._id} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-900">
                    {item.visit.helper?.name} @ {item.visit.family?.name}
                  </p>
                  <p className="text-xs text-slate-600">{item.visit.family?.addressText}</p>
                </div>
                <span className="text-xs font-medium text-[#0F766E]">
                  {t("admin.lastUpdated")}: {formatKolkataDateTime(item.lastUpdateAt)}
                </span>
              </div>

              <LiveRouteMap
                destinationCoords={destCoords}
                destinationLabel={item.visit.family?.addressText || item.visit.family?.name || t("map.destinationMark")}
                workerCoords={workerCoords}
                workerLabel={item.visit.helper?.name || t("map.workerDot")}
                trail={item.trail || []}
              />
            </div>
          );
        })
      )}
    </div>
  );
};
