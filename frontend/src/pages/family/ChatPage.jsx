import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getChatMessages, sendChatMessage, respondChatOffer } from "../../api/engagement";
import { useSocket } from "../../context/SocketContext";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

const QUICK_REPLIES = ["I can come at 8 AM", "Please change time", "Trial tomorrow works"];

export const ChatPage = () => {
  const { engagementId } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [amount, setAmount] = useState(200);
  const [date, setDate] = useState("2026-12-01");
  const [startTime, setStartTime] = useState("08:30");
  const [duration, setDuration] = useState(60);
  const socket = useSocket();

  const load = async () => {
    try {
      const res = await getChatMessages(engagementId);
      setMessages(res.data?.data?.messages || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    load();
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
      toast.success("Trial offer sent");
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const decideOffer = async (messageId, decision) => {
    try {
      await respondChatOffer(messageId, decision);
      toast.success(`Offer ${decision}ed`);
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-xl font-bold text-slate-900">Trial Chat & Offer Box</h1>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {QUICK_REPLIES.map((q) => (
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
        {messages.map((m) => (
          <div key={m._id} className="rounded-xl bg-slate-50 p-3 text-sm">
            {m.type === "offer" && m.offer ? (
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0F766E]">Trial Offer: {formatINR(m.offer.amount)}</span>
                  <StatusChip status={m.offer.status} />
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Date: {m.offer.date} • Time: {m.offer.startTime} • Duration: {m.offer.duration} min
                </p>
                {m.offer.status === "pending" && (
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => decideOffer(m._id, "accept")} className="min-h-[40px] rounded-lg bg-[#16A34A] px-3 text-xs font-bold text-white">
                      Accept
                    </button>
                    <button type="button" onClick={() => decideOffer(m._id, "reject")} className="min-h-[40px] rounded-lg bg-[#DC2626] px-3 text-xs font-bold text-white">
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p>{m.text}</p>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={text}
          maxLength={140}
          onChange={(e) => setText(e.target.value)}
          placeholder="Short message (max 140 chars)"
          className="min-h-[46px] flex-1 rounded-xl border border-slate-300 px-3 text-sm"
        />
        <button type="button" onClick={() => sendText(text, "text")} className="min-h-[46px] rounded-xl bg-[#0F766E] px-4 text-sm font-bold text-white">
          Send
        </button>
      </div>

      <form onSubmit={sendOffer} className="mt-4 space-y-2 rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-sm font-bold text-slate-900">Send Trial Offer</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-semibold">Trial Amount (₹)</label>
            <input type="number" min={0} value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="text-xs font-semibold">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="text-xs font-semibold">Start Time</label>
            <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="text-xs font-semibold">Duration (min)</label>
            <input type="number" min={15} value={duration} onChange={(e) => setDuration(e.target.value)} className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
        </div>
        <button type="submit" className="min-h-[46px] w-full rounded-xl bg-[#F59E0B] font-bold text-slate-950">
          Send Offer
        </button>
      </form>
    </div>
  );
};