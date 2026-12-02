export const formatDistance = (meters) => {
  if (meters == null || Number.isNaN(Number(meters))) return "";
  const m = Number(meters);
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(1)} km`;
};

export const formatKolkataDateTime = (isoOrDate) => {
  if (!isoOrDate) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(isoOrDate));
};

export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString("en-IN")}`;
};