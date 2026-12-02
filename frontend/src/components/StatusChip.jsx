const STYLES = {
  trial: "bg-amber-100 text-amber-800",
  active: "bg-green-100 text-green-800",
  ended: "bg-slate-200 text-slate-700",
  sent: "bg-blue-100 text-blue-800",
  accepted: "bg-green-100 text-green-800",
  declined: "bg-red-100 text-red-800",
  open: "bg-amber-100 text-amber-800",
  partial: "bg-amber-100 text-amber-800",
  settled: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export const StatusChip = ({ status = "" }) => {
  const key = String(status).toLowerCase();
  const cls = STYLES[key] || "bg-slate-100 text-slate-700";
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${cls}`}>
      {status}
    </span>
  );
};