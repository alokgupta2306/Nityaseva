import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminSettings, updateAdminSettings } from "../../api/admin";

export const SettingsPage = () => {
  const { t } = useTranslation();
  const [qrRadiusMeters, setQrRadiusMeters] = useState(100);
  const [noticeDays, setNoticeDays] = useState(3);
  const [disputeWindowHours, setDisputeWindowHours] = useState(48);
  const [visitAutocloseHours, setVisitAutocloseHours] = useState(4);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAdminSettings()
      .then((r) => {
        const map = Object.fromEntries(
          (r.data?.data?.settings || []).map((s) => [s.key, s.value])
        );
        if (map.qrRadiusMeters != null) setQrRadiusMeters(map.qrRadiusMeters);
        if (map.noticeDays != null) setNoticeDays(map.noticeDays);
        if (map.disputeWindowHours != null) setDisputeWindowHours(map.disputeWindowHours);
        if (map.visitAutocloseHours != null) setVisitAutocloseHours(map.visitAutocloseHours);
      })
      .catch((err) => toast.error(err.message));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSettings({
        qrRadiusMeters: Number(qrRadiusMeters),
        noticeDays: Number(noticeDays),
        disputeWindowHours: Number(disputeWindowHours),
        visitAutocloseHours: Number(visitAutocloseHours),
      });
      toast.success(t("admin.settingsUpdated"));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.settingsTitle")}</h1>
      <form
        onSubmit={handleSave}
        className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div>
          <label className="text-xs font-semibold">{t("admin.qrRadius")}</label>
          <input
            type="number"
            min={20}
            value={qrRadiusMeters}
            onChange={(e) => setQrRadiusMeters(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3"
          />
        </div>
        <div>
          <label className="text-xs font-semibold">{t("admin.noticePeriod")}</label>
          <input
            type="number"
            min={0}
            value={noticeDays}
            onChange={(e) => setNoticeDays(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3"
          />
        </div>
        <div>
          <label className="text-xs font-semibold">{t("admin.disputeWindow")}</label>
          <input
            type="number"
            min={1}
            value={disputeWindowHours}
            onChange={(e) => setDisputeWindowHours(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3"
          />
        </div>
        <div>
          <label className="text-xs font-semibold">{t("admin.visitAutoclose")}</label>
          <input
            type="number"
            min={1}
            value={visitAutocloseHours}
            onChange={(e) => setVisitAutocloseHours(e.target.value)}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[46px] w-full rounded-xl bg-[#0F766E] font-bold text-white"
        >
          {saving ? t("common.saving") : t("admin.saveSettings")}
        </button>
      </form>
    </div>
  );
};
