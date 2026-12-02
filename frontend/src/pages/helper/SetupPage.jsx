import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { saveHelperProfile } from "../../api/helper";
import { useGeolocation } from "../../hooks/useGeolocation";
import { MapPicker } from "../../components/MapPicker";

export const SetupPage = () => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState(["cooking"]);
  const [languages, setLanguages] = useState(["hi"]);
  const [expectedMonthlyPay, setExpectedMonthlyPay] = useState(2500);
  const [travelRadiusKm, setTravelRadiusKm] = useState(3);
  const { coords, loading: geoLoading, requestLocation, setCoords } = useGeolocation();
  const navigate = useNavigate();

  const toggleArr = (val, setter) => {
    setter((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await saveHelperProfile({
        name,
        bio,
        skills,
        languages,
        expectedMonthlyPay: Number(expectedMonthlyPay),
        travelRadiusKm: Number(travelRadiusKm),
        workAreaLocation: { type: "Point", coordinates: coords || [72.845, 19.228] },
      });
      toast.success(t("helperSetup.savedToast"));
      navigate("/helper/verify");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">{t("helperSetup.title")}</h1>
      <form onSubmit={handleSave} className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <label className="block text-sm font-semibold">{t("helperSetup.name")}</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div>
          <label className="block text-sm font-semibold">{t("helperSetup.skills")}</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["cooking", "utensils", "cleaning"].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleArr(s, setSkills)}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold ${
                  skills.includes(s) ? "border-[#0F766E] bg-teal-50 text-[#0F766E]" : "border-slate-200"
                }`}
              >
                {t(`skills.${s}`)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold">{t("helperSetup.languages")}</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["en", "hi", "mr"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => toggleArr(l, setLanguages)}
                className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold ${
                  languages.includes(l) ? "border-[#0F766E] bg-teal-50 text-[#0F766E]" : "border-slate-200"
                }`}
              >
                {t(`languages.${l}`)}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold">{t("helperSetup.expectedPay")}</label>
            <input type="number" value={expectedMonthlyPay} onChange={(e) => setExpectedMonthlyPay(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-semibold">{t("helperSetup.travelRadius")}</label>
            <input type="number" step="0.5" value={travelRadiusKm} onChange={(e) => setTravelRadiusKm(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
        </div>

        <div className="space-y-2 rounded-xl bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              {t("helperSetup.workAreaLabel")}
            </span>
            <button
              type="button"
              onClick={requestLocation}
              disabled={geoLoading}
              className="min-h-[38px] rounded-lg bg-[#0F766E] px-3 text-xs font-bold text-white"
            >
              {geoLoading ? t("map.locating") : t("helperSetup.setCurrentLocation")}
            </button>
          </div>
          <MapPicker
            coords={coords || [72.845, 19.228]}
            onChange={setCoords}
            destinationLabel={t("map.workAreaDestination")}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold">{t("helperSetup.bio")}</label>
          <input value={bio} onChange={(e) => setBio(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          {t("helperSetup.saveAndVerify")}
        </button>
      </form>
    </div>
  );
};
