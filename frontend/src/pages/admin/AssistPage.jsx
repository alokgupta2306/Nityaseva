import { useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { assistHelper } from "../../api/admin";

export const AssistPage = () => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [skillsText, setSkillsText] = useState("cooking, cleaning");
  const [expectedMonthlyPay, setExpectedMonthlyPay] = useState(2500);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const skills = skillsText
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      await assistHelper({
        name,
        phone,
        skills,
        expectedMonthlyPay: Number(expectedMonthlyPay) || 0,
        notes,
      });
      toast.success(t("admin.assistSaved"));
      setName("");
      setPhone("");
      setNotes("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.assistTitle")}</h1>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <label className="block text-xs font-semibold">{t("admin.helperFullName")}</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div>
          <label className="block text-xs font-semibold">{t("admin.phoneNumber")}</label>
          <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div>
          <label className="block text-xs font-semibold">{t("admin.skillsComma")}</label>
          <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div>
          <label className="block text-xs font-semibold">{t("helperSetup.expectedPay")}</label>
          <input type="number" value={expectedMonthlyPay} onChange={(e) => setExpectedMonthlyPay(e.target.value)} className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div>
          <label className="block text-xs font-semibold">{t("admin.coordinatorNotes")}</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 min-h-[76px] w-full rounded-xl border border-slate-300 p-3" />
        </div>
        <button type="submit" disabled={submitting} className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          {submitting ? t("common.saving") : t("admin.createAssistHelper")}
        </button>
      </form>
    </div>
  );
};
