import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getChatMessages, sendChatMessage, respondChatOffer } from "../../api/engagement";
import { useSocket } from "../../context/SocketContext";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const ChatPage = () => {
  const { t } = useTranslation();
  const { engagementId } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [amount, setAmount] = useState(200);
  const [date, setDate] = useState("2026-12-01");
  const [startTime, setStartTime] = useState("08:30");
  const [duration, setDuration] = useState(60);
  const socket = useSocket();

  const quickReplies = [
    t("chat.quickReplies.come8am"),
    t("chat.quickReplies.changeTime"),
    t("chat.quickReplies.trialTomorrow"),
  ];

  const load = useCallback(async () => {
    try {
      const res = await getChatMessages(engagementId);
      setMessages(res.data?.data?.messages || []);
    } catch (err) {
      toast.error(err.message);
    }
  }, [engagementId]);

  useEffect(() => {
    getChatMessages(engagementId)
      .then((res) => setMessages(res.data?.data?.messages || []))
      .catch((err) => toast.error(err.message));
    if (!socket) return;
    socket.emit("join:engagement", engagementId);
    const onMsg = (msg) => {
      if (msg.engagement === engagementId) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      }
    };
    socket.on("chat:message", onMsg);
    return () => socket.off("chat:message", onMsg);
  }, [engagementId, socket]);

  const sendText = async (msgText, type = "text") => {
    if (!msgText?.trim()) return;
    try {
      await sendChatMessage(engagementId, { type, text: msgText.trim() });
      setText("");
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const sendOffer = async (e) => {
    e.preventDefault();
    try {
      await sendChatMessage(engagementId, {
        type: "offer",
        offer: { amount: Number(amount), date, startTime, duration: Number(duration) },
      });
      toast.success(t("chat.offerSent"));
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const decideOffer = async (messageId, decision) => {
    try {
      await respondChatOffer(messageId, decision);
      toast.success(decision === "accept" ? t("chat.offerAccepted") : t("chat.offerRejected"));
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-xl font-bold text-slate-900">{t("chat.familyTitle")}</h1>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {quickReplies.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendText(q, "quick")}
            className="min-h-[38px] rounded-full border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700"
          >
            {q}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
        {messages.length === 0 ? (
          <p className="text-xs text-slate-500">{t("chat.empty")}</p>
        ) : (
          messages.map((m) => (
            <div key={m._id} className="rounded-xl bg-slate-50 p-3 text-sm">
              {m.type === "offer" && m.offer ? (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0F766E]">
                      {t("chat.trialOffer")}: {formatINR(m.offer.amount)}
                    </span>
                    <StatusChip status={m.offer.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {t("chat.date")}: {m.offer.date} • {t("chat.startTime")}: {m.offer.startTime} • {t("chat.duration")}: {m.offer.duration} {t("common.min")}
                  </p>
                  {m.offer.status === "pending" && (
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => decideOffer(m._id, "accept")} className="min-h-[40px] rounded-lg bg-[#16A34A] px-3 text-xs font-bold text-white">
                        {t("chat.accept")}
                      </button>
                      <button type="button" onClick={() => decideOffer(m._id, "reject")} className="min-h-[40px] rounded-lg bg-[#DC2626] px-3 text-xs font-bold text-white">
                        {t("chat.reject")}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <p>{m.text}</p>
              )}
            </div>
          ))
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={text}
          maxLength={140}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("chat.placeholder")}
          className="min-h-[46px] flex-1 rounded-xl border border-slate-300 px-3 text-sm"
        />
        <button type="button" onClick={() => sendText(text, "text")} className="min-h-[46px] rounded-xl bg-[#0F766E] px-4 text-sm font-bold text-white">
          {t("common.send")}
        </button>
      </div>

      <form onSubmit={sendOffer} className="mt-4 space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-sm font-bold text-slate-900">{t("chat.sendOfferTitle")}</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-semibold">{t("chat.trialAmount")}</label>
            <input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="text-xs font-semibold">{t("chat.date")}</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="text-xs font-semibold">{t("chat.startTime")}</label>
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="text-xs font-semibold">{t("chat.durationMin")}</label>
            <input type="number" min={15} value={duration} onChange={(e) => setDuration(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
        </div>
        <button type="submit" className="min-h-[46px] w-full rounded-xl bg-[#F59E0B] font-bold text-slate-950">
          {t("chat.sendOfferBtn")}
        </button>
      </form>
    </div>
  );
};
