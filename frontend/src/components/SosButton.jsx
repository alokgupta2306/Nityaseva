import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";

export const SosButton = ({ onConfirmSos, disabled = false }) => {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setConfirming(true)}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 py-3 text-lg font-bold text-white shadow hover:bg-red-700 disabled:opacity-50"
      >
        <AlertTriangle className="h-5 w-5" />
        {t("sos")}
      </button>
    );
  }

  return (
    <div className="rounded-xl border-2 border-[#DC2626] bg-red-50 p-3">
      <p className="mb-2 text-sm font-semibold text-red-900">
        {t("sosBox.confirmPrompt")}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            onConfirmSos();
          }}
          className="min-h-[48px] flex-1 rounded-lg bg-[#DC2626] px-3 py-2 text-sm font-bold text-white"
        >
          {t("sosBox.confirmBtn")}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="min-h-[48px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
        >
          {t("common.cancel")}
        </button>
      </div>
    </div>
  );
};
