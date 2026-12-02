import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Home, Wrench } from "lucide-react";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { setUserRole } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";

export const RolePage = () => {
  const { t } = useTranslation();
  const [saving, setSaving] = useState(false);
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const pickRole = async (role) => {
    setSaving(true);
    try {
      const res = await setUserRole(role);
      setUser(res.data?.data?.user);
      toast.success(t("role.roleSet", { role: t(role) }));
      navigate(role === "family" ? "/family/setup" : "/helper/setup");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{t("role.title")}</h1>
        <p className="mt-1 text-sm text-slate-600">{t("role.subtitle")}</p>

        <div className="mt-6 grid gap-4">
          <button
            type="button"
            disabled={saving}
            onClick={() => pickRole("family")}
            className="flex min-h-[76px] items-center gap-4 rounded-2xl border-2 border-slate-200 p-4 text-left hover:border-[#0F766E] hover:bg-teal-50/40"
          >
            <Home className="h-7 w-7 text-[#0F766E]" />
            <div>
              <div className="text-lg font-bold text-slate-900">{t("family")}</div>
              <div className="text-xs text-slate-600">{t("role.familyDesc")}</div>
            </div>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => pickRole("helper")}
            className="flex min-h-[76px] items-center gap-4 rounded-2xl border-2 border-slate-200 p-4 text-left hover:border-[#0F766E] hover:bg-teal-50/40"
          >
            <Wrench className="h-7 w-7 text-[#0F766E]" />
            <div>
              <div className="text-lg font-bold text-slate-900">{t("helper")}</div>
              <div className="text-xs text-slate-600">{t("role.helperDesc")}</div>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
