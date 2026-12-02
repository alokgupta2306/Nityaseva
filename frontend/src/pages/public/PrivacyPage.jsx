import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export const PrivacyPage = () => {
  const { t } = useTranslation();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{t("privacy.title")}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">{t("privacy.p1")}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">{t("privacy.p2")}</p>
        <Link to="/preview" className="mt-5 inline-block text-sm font-bold text-[#0F766E]">
          {t("common.backToPreview")}
        </Link>
      </div>
    </div>
  );
};
