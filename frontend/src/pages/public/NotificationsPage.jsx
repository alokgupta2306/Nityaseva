import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { listNotifications, markNotificationRead } from "../../api/engagement";
import { useSocket } from "../../context/SocketContext";
import { formatKolkataDateTime } from "../../utils/format";

export const NotificationsPage = () => {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const socket = useSocket();

  const load = () => {
    listNotifications()
      .then((res) => setItems(res.data?.data?.notifications || []))
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
    if (!socket) return;
    const onNew = (notif) => {
      setItems((prev) => (prev.some((n) => n._id === notif._id) ? prev : [notif, ...prev]));
    };
    socket.on("notification:new", onNew);
    return () => socket.off("notification:new", onNew);
  }, [socket]);

  const handleRead = async (id) => {
    try {
      await markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, read: true } : n)));
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">{t("notifications")}</h1>
        <Link to="/settings" className="text-sm font-bold text-[#0F766E]">
          {t("settings")}
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {items.length === 0 ? (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            {t("notificationsPage.empty")}
          </p>
        ) : (
          items.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.read && handleRead(n._id)}
              className={`cursor-pointer rounded-2xl border p-4 ${
                n.read ? "border-slate-200 bg-white" : "border-[#0F766E] bg-teal-50/40"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">{n.title}</span>
                <span className="text-xs text-slate-500">{formatKolkataDateTime(n.createdAt)}</span>
              </div>
              <p className="mt-1 text-sm text-slate-700">{n.body}</p>
              {n.link && (
                <Link to={n.link} className="mt-2 inline-block text-xs font-bold text-[#0F766E]">
                  {t("common.open")} →
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
