import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

export const QrPanel = ({ qrToken, label }) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!qrToken) return;
    try {
      await navigator.clipboard.writeText(qrToken);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">{label || t("familyQr.title")}</h2>
      <p className="mt-1 text-xs text-slate-600">{t("familyQr.subtitle")}</p>

      <div className="mt-5 flex justify-center rounded-2xl bg-slate-50 p-4">
        {qrToken ? (
          <QRCodeSVG value={qrToken} size={216} />
        ) : (
          <p className="py-16 text-sm text-slate-500">{t("familyQr.generating")}</p>
        )}
      </div>

      {qrToken && (
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
          <span className="truncate font-mono text-xs text-slate-600">{qrToken}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 text-xs font-bold text-[#0F766E] shadow-2xs"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? t("common.copied") : t("common.copy")}
          </button>
        </div>
      )}
    </div>
  );
};
