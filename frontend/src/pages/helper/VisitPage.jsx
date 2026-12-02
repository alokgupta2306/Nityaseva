import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { completeVisit, pingVisitLocation, sendSosAlert } from "../../api/visit";
import { useCountdown } from "../../hooks/useCountdown";
import { useGeolocation } from "../../hooks/useGeolocation";
import { useSocket } from "../../context/SocketContext";
import { SosButton } from "../../components/SosButton";

export const VisitPage = () => {
  const { visitId } = useParams();
  const [startTime] = useState(() => new Date().toISOString());
  const { formatted } = useCountdown(startTime);
  const { coords, accuracy, requestLocation } = useGeolocation();
  const socket = useSocket();
  const navigate = useNavigate();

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
    } else {
      pingVisitLocation(visitId, {
        longitude: coords[0],
        latitude: coords[1],
        accuracy,
      }).catch(() => {});
    }
  }, [coords, accuracy, visitId, socket]);

  const handleDone = async () => {
    try {
      await completeVisit(visitId);
      toast.success("Work done recorded");
      navigate("/helper/schedule");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSos = async () => {
    const loc = coords || [72.845, 19.228];
    try {
      await sendSosAlert({ longitude: loc[0], latitude: loc[1], visitId });
      toast.success("SOS alert sent to admin");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-6 pb-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase text-[#0F766E]">Visit In Progress</p>
        <p className="mt-2 font-mono text-4xl font-extrabold text-slate-900">{formatted}</p>
        <p className="mt-2 text-xs text-slate-500">
          Live location shared with admin until Work done.
        </p>

        <button
          type="button"
          onClick={handleDone}
          className="mt-6 min-h-[54px] w-full rounded-xl bg-[#16A34A] text-lg font-bold text-white"
        >
          Work done
        </button>
      </div>

      <SosButton onConfirmSos={handleSos} />
    </div>
  );
};