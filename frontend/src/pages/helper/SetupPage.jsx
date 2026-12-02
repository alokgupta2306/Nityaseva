import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { saveHelperProfile } from "../../api/helper";
import { useGeolocation } from "../../hooks/useGeolocation";

export const SetupPage = () => {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState(["cooking"]);
  const [languages, setLanguages] = useState(["hi"]);
  const [expectedMonthlyPay, setExpectedMonthlyPay] = useState(2500);
  const [travelRadiusKm, setTravelRadiusKm] = useState(3);
  const { coords, requestLocation } = useGeolocation();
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
      toast.success("Helper profile saved");
      navigate("/helper/verify");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Helper Setup</h1>
      <form onSubmit={handleSave} className="mt-4 space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <label className="block text-sm font-semibold">Name</label>
          <input required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div>
          <label className="block text-sm font-semibold">Skills</label>
          <div className="mt-2 flex gap-2">
            {["cooking", "utensils", "cleaning"].map((s) => (
              <button key={s} type="button" onClick={() => toggleArr(s, setSkills)} className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold capitalize ${skills.includes(s) ? "border-[#0F766E] bg-teal-50 text-[#0F766E]" : "border-slate-200"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-semibold">Languages</label>
          <div className="mt-2 flex gap-2">
            {["en", "hi", "mr"].map((l) => (
              <button key={l} type="button" onClick={() => toggleArr(l, setLanguages)} className={`min-h-[44px] rounded-xl border px-3 text-xs font-bold uppercase ${languages.includes(l) ? "border-[#0F766E] bg-teal-50 text-[#0F766E]" : "border-slate-200"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold">Expected Pay (₹/mo)</label>
            <input type="number" value={expectedMonthlyPay} onChange={(e) => setExpectedMonthlyPay(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
          <div>
            <label className="block text-xs font-semibold">Travel Radius (km)</label>
            <input type="number" step="0.5" value={travelRadiusKm} onChange={(e) => setTravelRadiusKm(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
          </div>
        </div>
        <button type="button" onClick={requestLocation} className="min-h-[44px] w-full rounded-xl border border-slate-300 text-xs font-bold text-slate-700">
          {coords ? `Work Area Pin: ${coords[1].toFixed(4)}, ${coords[0].toFixed(4)}` : "Set Current Work Area Location"}
        </button>
        <div>
          <label className="block text-xs font-semibold">Short Bio</label>
          <input value={bio} onChange={(e) => setBio(e.target.value)} className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          Save & Continue to Verification
        </button>
      </form>
    </div>
  );
};