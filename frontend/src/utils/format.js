import i18n from "../i18n";

const LOCALE_MAP = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export const formatDistance = (meters, t = null) => {
  if (meters == null || Number.isNaN(Number(meters))) return "";
  const m = Number(meters);
  const translate = t || i18n.t.bind(i18n);
  if (m < 1000) return `${Math.round(m)} ${translate("common.meters", "m")}`;
  return `${(m / 1000).toFixed(1)} ${translate("common.km", "km")}`;
};

export const formatKolkataDateTime = (isoOrDate, lang = null) => {
  if (!isoOrDate) return "";
  const activeLang = lang || i18n.language || "en";
  const locale = LOCALE_MAP[activeLang] || "en-IN";
  return new Intl.DateTimeFormat(locale, {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoOrDate));
};

export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString("en-IN")}`;
};
