import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getAdminSos, updateSos } from "../../api/admin";
import { useSocket } from "../../context/SocketContext";
import { StatusChip } from "../../components/StatusChip";
import { formatKolkataDateTime } from "../../utils/format";

export const SosCentrePage = () => {
  const [alerts, setAlerts] = useState([]);
  const socket = useSocket();

  const load = () => {
    getAdminSos().then((res) => setAlerts(res.data?.data?.alerts || [])).catch(() => {});
  };

  useEffect(() => {
    load();
    if (!socket) return;
    socket.on("sos:new", load);
    socket.on("sos:update", load);
    return () => {
      socket.off("sos:new", load);
      socket.off("sos:update", load);
    };
  }, [socket]);

  const changeStatus = async (id, status) => {
    try {
      await updateSos(id, { status, notes: `Marked ${status} by admin` });
      toast.success(`SOS ${status}`);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">SOS Centre</h1>
      {alerts.map((a) => (
        <div key={a._id} className="rounded-2xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900">{a.helper?.name || "Helper"} ({a.helper?.user?.phone || "No phone"})</span>
            <StatusChip status={a.status} />
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Address: {a.addressText || "GPS only"} • {formatKolkataDateTime(a.createdAt)}
          </p>
          {a.location?.coordinates && (
            <p className="mt-1 font-mono text-xs text-slate-500">
              Lat: {a.location.coordinates[1]}, Lng: {a.location.coordinates[0]}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            {a.status === "open" && (
              <button type="button" onClick={() => changeStatus(a._id, "acknowledged")} className="rounded-xl bg-[#F59E0B] px-3 py-2 text-xs font-bold text-slate-950">
                Acknowledge
              </button>
            )}
            {a.status !== "resolved" && (
              <button type="button" onClick={() => changeStatus(a._id, "resolved")} className="rounded-xl bg-[#16A34A] px-3 py-2 text-xs font-bold text-white">
                Mark Resolved
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};