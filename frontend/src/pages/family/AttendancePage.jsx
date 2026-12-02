import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { listVisits, getVisitDetail, disputeVisit } from "../../api/visit";
import { useSocket } from "../../context/SocketContext";
import { LiveRouteMap } from "../../components/LiveRouteMap";
import { formatDistance, formatKolkataDateTime } from "../../utils/format";

export const AttendancePage = () => {
  const { t } = useTranslation();
  const { engagementId } = useParams();
  const [visits, setVisits] = useState([]);
  const [liveVisitDetail, setLiveVisitDetail] = useState(null);
  const socket = useSocket();

  const load = useCallback(() => {
    listVisits({ engagementId })
      .then((res) => {
        const rows = res.data?.data?.visits || [];
        setVisits(rows);
        const openVisit = rows.find((v) => !v.closedAt);
        if (openVisit) {
          getVisitDetail(openVisit._id)
            .then((dRes) => setLiveVisitDetail(dRes.data?.data || null))
            .catch(() => {});
        } else {
          setLiveVisitDetail(null);
        }
      })
      .catch((err) => toast.error(err.message));
  }, [engagementId]);

  useEffect(() => {
    load();
    if (!socket) return;
    socket.emit("join:engagement", engagementId);
    const onPing = (payload) => {
      if (String(payload?.engagementId) === String(engagementId)) {
        setLiveVisitDetail((prev) => {
          if (!prev) return prev;
          const nextPings = payload.coordinates
            ? [...(prev.pings || []), payload.coordinates]
            : prev.pings;
          return { ...prev, pings: nextPings };
        });
      }
    };
    socket.on("location:ping", onPing);
    return () => socket.off("location:ping", onPing);
  }, [engagementId, socket, load]);

  const handleDispute = async (visitId) => {
    try {
      await disputeVisit(visitId, t("attendance.disputeReason"));
      toast.success(t("attendance.disputeSent"));
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const openVisit = liveVisitDetail?.visit;
  const openPings = liveVisitDetail?.pings || [];
  const workerCoords =
    openPings.length > 0
      ? openPings[openPings.length - 1]
      : openVisit?.scanLocation?.coordinates;

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">{t("attendance.title")}</h1>

      {openVisit && openVisit.family?.homeLocation?.coordinates && (
        <div className="mt-4 space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#0F766E]">
            {t("attendance.liveTracking")}
          </p>
          <LiveRouteMap
            destinationCoords={openVisit.family.homeLocation.coordinates}
            destinationLabel={openVisit.family.addressText || openVisit.family.name}
            workerCoords={workerCoords}
            workerLabel={openVisit.helper?.name || t("helper")}
            trail={openPings}
          />
        </div>
      )}

      <div className="mt-4 space-y-3">
        {visits.map((v) => (
          <div key={v._id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900">{v.date}</span>
              <span className="text-xs font-semibold text-slate-600">
                {v.valid ? t("statuses.valid") : t("statuses.invalid")} •{" "}
                {formatDistance(v.distanceMeters, t)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {t("attendance.inTime")}: {formatKolkataDateTime(v.scanAt)}{" "}
              {v.closedAt
                ? `• ${t("attendance.outTime")}: ${formatKolkataDateTime(v.closedAt)}`
                : `• ${t("attendance.openVisit")}`}
            </p>
            {v.disputeStatus === "none" ? (
              <button
                type="button"
                onClick={() => handleDispute(v._id)}
                className="mt-3 min-h-[40px] rounded-xl border border-amber-400 px-3 text-xs font-bold text-amber-800"
              >
                {t("attendance.disputeBtn")}
              </button>
            ) : (
              <p className="mt-2 text-xs font-semibold text-amber-700">
                {t("attendance.disputeStatus")}: {t(`statuses.${v.disputeStatus}`, v.disputeStatus)}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
