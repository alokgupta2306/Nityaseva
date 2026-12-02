import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getChatMessages, sendChatMessage, respondChatOffer } from "../../api/engagement";
import { useSocket } from "../../context/SocketContext";
import { useAuth } from "../../context/AuthContext";
import { ChatBubble } from "../../components/ChatBubble";
import { OfferBox } from "../../components/OfferBox";

export const ChatPage = () => {
  const { t } = useTranslation();
  const { engagementId } = useParams();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [busyOfferId, setBusyOfferId] = useState(null);
  const socket = useSocket();
  const { user } = useAuth();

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

  const handleRespondOffer = async (messageId, decision) => {
    setBusyOfferId(messageId);
    try {
      await respondChatOffer(messageId, decision);
      toast.success(decision === "accept" ? t("chat.trialAccepted") : t("chat.trialDeclined"));
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyOfferId(null);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-xl font-bold text-slate-900">{t("chat.helperTitle")}</h1>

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

      <div className="mt-3 space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        {messages.length === 0 ? (
          <p className="text-xs text-slate-500">{t("chat.empty")}</p>
        ) : (
          messages.map((m) => {
            if (m.type === "offer" && m.offer) {
              return (
                <OfferBox
                  key={m._id}
                  offer={m.offer}
                  disabled={busyOfferId === m._id}
                  onRespond={(decision) => handleRespondOffer(m._id, decision)}
                />
              );
            }
            const senderId = m.sender?._id || m.sender;
            const isOwn = Boolean(user?._id && senderId && String(senderId) === String(user._id));
            return <ChatBubble key={m._id} message={m} isOwn={isOwn} />;
          })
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
        <button
          type="button"
          onClick={() => sendText(text, "text")}
          className="min-h-[46px] rounded-xl bg-[#0F766E] px-4 text-sm font-bold text-white"
        >
          {t("common.send")}
        </button>
      </div>
    </div>
  );
};
