import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getFamilyProfile, saveFamilyProfile } from "../../api/family";
import { saveUserConsent } from "../../api/auth";
import { useGeolocation } from "../../hooks/useGeolocation";
import { MapPicker } from "../../components/MapPicker";

const ALL_TASKS = ["cooking", "utensils", "cleaning"];

export const SetupPage = () => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [society, setSociety] = useState("");
  const [building, setBuilding] = useState("");
  const [flat, setFlat] = useState("");
  const [addressText, setAddressText] = useState("");
  const [tasks, setTasks] = useState(["cooking"]);
  const [fromTime, setFromTime] = useState("08:00");
  const [toTime, setToTime] = useState("10:00");
  const [daysPerWeek, setDaysPerWeek] = useState(6);
  const [budgetMonthly, setBudgetMonthly] = useState(2500);
  const [consent, setConsent] = useState(true);
  const [saving, setSaving] = useState(false);

  const { coords, error: geoError, loading: geoLoading, requestLocation, setCoords } = useGeolocation();
  const navigate = useNavigate();

  useEffect(() => {
    getFamilyProfile()
      .then((res) => {
        const p = res.data?.data?.profile;
        if (!p) return;
        setName(p.name || "");
        setSociety(p.society || "");
        setBuilding(p.building || "");
        setFlat(p.flat || "");
        setAddressText(p.addressText || "");
        if (Array.isArray(p.tasks) && p.tasks.length) setTasks(p.tasks);
        if (p.preferredWindow?.from) setFromTime(p.preferredWindow.from);
        if (p.preferredWindow?.to) setToTime(p.preferredWindow.to);
        if (p.daysPerWeek) setDaysPerWeek(p.daysPerWeek);
        if (p.budgetMonthly) setBudgetMonthly(p.budgetMonthly);
        if (p.homeLocation?.coordinates?.length === 2) setCoords(p.homeLocation.coordinates);
      })
      .catch(() => {});
  }, [setCoords]);

  const toggleTask = (task) => {
    setTasks((prev) => (prev.includes(task) ? prev.filter((tItem) => tItem !== task) : [...prev, task]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const finalCoords = coords || [72.845, 19.228];
    setSaving(true);
    try {
      if (consent) await saveUserConsent();
      await saveFamilyProfile({
        name,
        society,
        building,
        flat,
        addressText,
        homeLocation: { type: "Point", coordinates: finalCoords },
        tasks,
        preferredWindow: { from: fromTime, to: toTime },
        daysPerWeek: Number(daysPerWeek),
        budgetMonthly: Number(budgetMonthly),
      });
      toast.success(t("familySetup.savedToast"));
      navigate("/family/helpers");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">{t("familySetup.title")}</h1>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <label className="block text-sm font-semibold">{t("familySetup.fullName")}</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs font-semibold">{t("familySetup.society")}</label>
            <input value={society} onChange={(e) => setSociety(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-semibold">{t("familySetup.building")}</label>
            <input value={building} onChange={(e) => setBuilding(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-semibold">{t("familySetup.flat")}</label>
            <input value={flat} onChange={(e) => setFlat(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold">{t("familySetup.fullAddress")}</label>
          <input required value={addressText} onChange={(e) => setAddressText(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>

        <div className="space-y-2 rounded-xl bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              {t("familySetup.locationLabel")}
            </span>
            <button
              type="button"
              onClick={requestLocation}
              disabled={geoLoading}
              className="min-h-[38px] rounded-lg bg-[#0F766E] px-3 text-xs font-bold text-white"
            >
              {geoLoading ? t("map.locating") : t("map.useMyLocation")}
            </button>
          </div>
          <MapPicker
            coords={coords || [72.845, 19.228]}
            onChange={setCoords}
            destinationLabel={society || addressText || t("map.homeDestination")}
          />
          {geoError && <p className="text-xs text-red-600">{geoError}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold">{t("familySetup.tasksNeeded")}</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_TASKS.map((task) => (
              <button
                key={task}
                type="button"
                onClick={() => toggleTask(task)}
                className={`min-h-[44px] rounded-xl border px-4 text-sm font-semibold ${
                  tasks.includes(task) ? "border-[#0F766E] bg-teal-50 text-[#0F766E]" : "border-slate-200 text-slate-700"
                }`}
              >
                {t(`skills.${task}`)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold">{t("familySetup.from")}</label>
            <input type="time" value={fromTime} onChange={(e) => setFromTime(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-semibold">{t("familySetup.to")}</label>
            <input type="time" value={toTime} onChange={(e) => setToTime(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold">{t("familySetup.daysPerWeek")}</label>
            <input type="number" min={1} max={7} value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-semibold">{t("familySetup.monthlyBudget")}</label>
            <input type="number" min={0} value={budgetMonthly} onChange={(e) => setBudgetMonthly(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          {t("familySetup.consent")}
        </label>

        <button type="submit" disabled={saving} className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          {saving ? t("common.saving") : t("familySetup.saveAndFind")}
        </button>
      </form>
    </div>
  );
};
