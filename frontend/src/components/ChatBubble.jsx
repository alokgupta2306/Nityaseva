import { useTranslation } from "react-i18next";
import { formatKolkataDateTime } from "../utils/format";

export const ChatBubble = ({ message, isOwn = false }) => {
  const { t } = useTranslation();

  return (
    <div className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm ${
          isOwn
            ? "rounded-br-sm bg-[#0F766E] text-white"
            : "rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-900"
        }`}
      >
        {message.type === "quick" && (
          <span
            className={`mb-1 block text-[10px] font-bold uppercase tracking-wide ${
              isOwn ? "text-teal-200" : "text-[#0F766E]"
            }`}
          >
            {t("chat.quickReply")}
          </span>
        )}
        <p className="leading-snug">{message.text}</p>
      </div>
      {message.createdAt && (
        <span className="mt-1 px-1 text-[10px] text-slate-400">
          {formatKolkataDateTime(message.createdAt)}
        </span>
      )}
    </div>
  );
};
