import { useEffect, useState } from "react";
import { getLiveVisits } from "../../api/admin";
import { useSocket } from "../../context/SocketContext";
import { formatKolkataDateTime } from "../../utils/format";

export const LiveMapPage = () => {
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
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">Live Open Visits</h1>
      {live.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">No active open visits right now.</p>
      ) : (
        live.map((item) => (
          <div key={item.visit._id} className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="font-bold">{item.visit.helper?.name} @ {item.visit.family?.name}</p>
            <p className="text-xs text-slate-600">{item.visit.family?.addressText}</p>
            <p className="mt-1 font-mono text-xs text-[#0F766E]">
              Last GPS: {item.lastLocation?.coordinates?.[1]}, {item.lastLocation?.coordinates?.[0]} • {formatKolkataDateTime(item.lastUpdateAt)}
            </p>
          </div>
        ))
      )}
    </div>
  );
};