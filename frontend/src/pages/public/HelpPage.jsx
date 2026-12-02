import { Link } from "react-router-dom";
import { PhoneCall } from "lucide-react";

export const HelpPage = () => (
  <div className="mx-auto max-w-xl px-4 py-8">
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Help & Emergency</h1>
      <p className="mt-2 text-sm text-slate-600">
        During an active visit, helpers can tap the red SOS button to alert the pilot coordinator with their live location and address.
      </p>
      <a
        href="tel:112"
        className="mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-4 text-lg font-bold text-white"
      >
        <PhoneCall className="h-5 w-5" />
        Call Emergency 112
      </a>
      <Link to="/preview" className="mt-5 inline-block text-sm font-bold text-[#0F766E]">
        ← Back to preview
      </Link>
    </div>
  </div>
);