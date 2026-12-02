import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";

const OPTIONS = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हिं" },
  { code: "mr", label: "मरा" },
];

export const LanguageSwitcher = () => {
  const { language, changeLanguage } = useLanguage();
  const { user } = useAuth();

  return (
    <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
      {OPTIONS.map((opt) => (
        <button
          key={opt.code}
          type="button"
          onClick={() => changeLanguage(opt.code, Boolean(user))}
          className={`min-h-[36px] min-w-[38px] rounded-md px-2 text-xs font-semibold transition ${
            language === opt.code
              ? "bg-[#0F766E] text-white"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};