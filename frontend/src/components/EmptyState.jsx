export const EmptyState = ({ title, subtitle, action }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center">
    <p className="text-base font-semibold text-slate-800">{title}</p>
    {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);