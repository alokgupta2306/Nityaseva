import { useEffect, useState } from "react";
import { Camera, X } from "lucide-react";
import { useTranslation } from "react-i18next";

export const CameraCapture = ({
  label,
  hint = "",
  facingMode = "environment",
  file = null,
  onChange,
}) => {
  const { t } = useTranslation();
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
          <Camera className="h-4 w-4 text-[#0F766E]" />
          <span>{label}</span>
        </label>
        {file && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg bg-white px-2 text-xs font-semibold text-red-600 shadow-2xs"
          >
            <X className="h-3.5 w-3.5" />
            {t("common.remove")}
          </button>
        )}
      </div>

      {hint && <p className="mt-1 text-[11px] text-slate-600">{hint}</p>}

      <input
        type="file"
        accept="image/*"
        capture={facingMode}
        onChange={(e) => onChange(e.target.files?.[0] || null)}
        className="mt-2 block w-full text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0F766E] file:px-3 file:py-2 file:text-xs file:font-bold file:text-white"
      />

      {previewUrl && (
        <img
          src={previewUrl}
          alt={label}
          className="mt-3 max-h-44 w-full rounded-lg border border-slate-200 bg-white object-contain"
        />
      )}
    </div>
  );
};
