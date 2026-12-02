import { Link } from "react-router-dom";
import { ShieldCheck, QrCode, Users, WifiOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useOnlineStatus } from "../../hooks/useOnlineStatus";
import { LanguageSwitcher } from "../../components/LanguageSwitcher";

export const PreviewPage = () => {
  const { t } = useTranslation();
  const isOnline = useOnlineStatus();

  return (
    <div className="mx-auto min-h-screen max-w-xl px-4 py-6">
      <header className="flex items-center justify-between">
        <span className="text-xl font-extrabold text-[#0F766E]">{t("appName")}</span>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Link
            to="/auth"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[#0F766E] px-4 text-sm font-bold text-white"
          >
            {t("login")}
          </Link>
        </div>
      </header>

      {!isOnline && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>{t("offlineBanner")}</span>
        </div>
      )}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Trusted, nearby home helpers for housing societies
        </h1>
        <p className="mt-2 text-slate-600">
          Browse verified helpers nearby, start with a trial offer, track attendance with a location-checked QR code, and record payments clearly in English, Hindi, or Marathi.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <ShieldCheck className="h-5 w-5 text-[#0F766E]" />
            <p className="mt-2 text-sm font-bold">ID Checked</p>
            <p className="mt-1 text-xs text-slate-600">OTP, ID photo, selfie & admin review.</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <QrCode className="h-5 w-5 text-[#0F766E]" />
            <p className="mt-2 text-sm font-bold">Location QR</p>
            <p className="mt-1 text-xs text-slate-600">Works only near the saved home pin.</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <Users className="h-5 w-5 text-[#0F766E]" />
            <p className="mt-2 text-sm font-bold">Regular Work</p>
            <p className="mt-1 text-xs text-slate-600">Steady nearby schedules & clear pay log.</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/auth"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#0F766E] px-5 text-base font-bold text-white"
          >
            {t("getStarted")}
          </Link>
          <Link
            to="/privacy"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700"
          >
            Privacy
          </Link>
          <Link
            to="/help"
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700"
          >
            Help / 112
          </Link>
        </div>
      </section>
    </div>
  );
};