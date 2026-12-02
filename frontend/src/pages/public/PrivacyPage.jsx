import { Link } from "react-router-dom";

export const PrivacyPage = () => (
  <div className="mx-auto max-w-xl px-4 py-8">
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Privacy & Consent</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">
        Nityaseva collects only the details needed for verification, nearby matching, attendance checks, and payment records. Helper ID documents and selfies are stored privately for admin verification and are removed when a helper leaves or requests deletion. Location pings are collected only during active visits between QR scan and Work done, and expire automatically under the retention policy.
      </p>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">
        Nityaseva never holds or transfers money in-app; payments are made directly via cash or UPI and recorded for transparency.
      </p>
      <Link to="/preview" className="mt-5 inline-block text-sm font-bold text-[#0F766E]">
        ← Back to preview
      </Link>
    </div>
  </div>
);