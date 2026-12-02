import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { completeVisit, getVisitDetail, pingVisitLocation, sendSosAlert } from "../../api/visit";
import { useCountdown } from "../../hooks/useCountdown";
import { useGeolocation } from "../../hooks/useGeolocation";
import { useSocket } from "../../context/SocketContext";
import { SosButton } from "../../components/SosButton";
import { LiveRouteMap } from "../../components/LiveRouteMap";

export const VisitPage = () => {
  const { t } = useTranslation();
  const { visitId } = useParams();
  const [startTime] = useState(() => new Date().toISOString());
  const [visitInfo, setVisitInfo] = useState(null);
  const [trail, setTrail] = useState([]);
  const { formatted } = useCountdown(startTime);
  const { coords, accuracy, requestLocation } = useGeolocation();
  const socket = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    if (!visitId) return;
    getVisitDetail(visitId)
      .then((res) => {
        setVisitInfo(res.data?.data?.visit || null);
        setTrail(res.data?.data?.pings || []);
      })
      .catch(() => {});
  }, [visitId]);

  useEffect(() => {
    requestLocation();
    const interval = setInterval(() => {
      requestLocation();
    }, 60000);
    return () => clearInterval(interval);
  }, [requestLocation]);

  useEffect(() => {
    if (!coords || !visitId) return;
    const payload = {
      visitId,
      longitude: coords[0],
      latitude: coords[1],
      accuracy,
    };

    if (socket?.connected) {
      socket.emit("location:ping", payload);
      Promise.resolve().then(() => setTrail((prev) => [...prev, coords]));
    } else {
      pingVisitLocation(visitId, {
        longitude: coords[0],
        latitude: coords[1],
        accuracy,
      })
        .then(() => setTrail((prev) => [...prev, coords]))
        .catch(() => {});
    }
  }, [coords, accuracy, visitId, socket]);

  const handleDone = async () => {
    try {
      await completeVisit(visitId);
      toast.success(t("visit.workDoneToast"));
      navigate("/helper/schedule");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSos = async () => {
    const loc = coords || [72.845, 19.228];
    try {
      await sendSosAlert({ longitude: loc[0], latitude: loc[1], visitId });
      toast.success(t("visit.sosSentToast"));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const destCoords = visitInfo?.family?.homeLocation?.coordinates;
  const workerCoords = coords || trail[trail.length - 1] || visitInfo?.scanLocation?.coordinates;

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-6 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase text-[#0F766E]">{t("visit.inProgress")}</p>
        <p className="mt-2 font-mono text-4xl font-extrabold text-slate-900">{formatted}</p>
        <p className="mt-2 text-xs text-slate-500">{t("visit.liveShared")}</p>

        <button
          type="button"
          onClick={handleDone}
          className="mt-6 min-h-[54px] w-full rounded-xl bg-[#16A34A] text-lg font-bold text-white"
        >
          {t("workDone")}
        </button>
      </div>

      {(destCoords || workerCoords) && (
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-bold uppercase text-slate-700">
            {t("visit.destinationMapTitle")}
          </p>
          <LiveRouteMap
            destinationCoords={destCoords}
            destinationLabel={visitInfo?.family?.addressText || visitInfo?.family?.name || t("map.destinationMark")}
            workerCoords={workerCoords}
            workerLabel={visitInfo?.helper?.name || t("map.workerDot")}
            trail={trail}
            heightClass="h-52"
          />
        </div>
      )}

      <SosButton onConfirmSos={handleSos} />
    </div>
  );
};
