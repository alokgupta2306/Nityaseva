import { createContext, useContext, useState } from "react";
import i18n from "../i18n";
import { setUserLanguage } from "../api/auth";

const LanguageContext = createContext(null);

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(localStorage.getItem("nityaseva_lang") || "en");

  const changeLanguage = async (lang, syncBackend = false) => {
    const nextLang = ["en", "hi", "mr"].includes(lang) ? lang : "en";
    localStorage.setItem("nityaseva_lang", nextLang);
    await i18n.changeLanguage(nextLang);
    setLanguage(nextLang);
    if (syncBackend) {
      try {
        await setUserLanguage(nextLang);
      } catch {
        // Ignore if not logged in
      }
    }
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);