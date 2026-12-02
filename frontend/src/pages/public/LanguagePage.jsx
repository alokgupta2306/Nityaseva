import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/LanguageContext";

const LANGS = [
  { code: "en", title: "English", sub: "Continue in English" },
  { code: "hi", title: "हिन्दी", sub: "हिंदी में जारी रखें" },
  { code: "mr", title: "मराठी", sub: "मराठीत पुढे जा" },
];

export const LanguagePage = () => {
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleSelect = async (code) => {
    await changeLanguage(code, false);
    navigate("/preview");
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-[#0F766E]">{t("appName")}</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">{t("chooseLanguage")}</h1>

        <div className="mt-6 space-y-3">
          {LANGS.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => handleSelect(item.code)}
              className={`flex min-h-[60px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                language === item.code
                  ? "border-[#0F766E] bg-teal-50/60"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <div>
                <div className="text-lg font-bold text-slate-900">{item.title}</div>
                <div className="text-xs text-slate-600">{item.sub}</div>
              </div>
              <span className="text-sm font-bold text-[#0F766E]">→</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};