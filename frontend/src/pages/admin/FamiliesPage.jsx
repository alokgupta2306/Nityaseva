import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminFamilies } from "../../api/admin";

export const FamiliesPage = () => {
  const { t } = useTranslation();
  const [list, setList] = useState([]);

  useEffect(() => {
    getAdminFamilies()
      .then((r) => setList(r.data?.data?.families || []))
      .catch((err) => toast.error(err.message));
  }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.familiesDirectory")}</h1>
      {list.map((f) => (
        <Link
          key={f._id}
          to={`/admin/families/${f._id}`}
          className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-[#0F766E]"
        >
          <p className="font-bold text-slate-900">
            {f.name} <span className="text-xs font-normal text-slate-500">({f.user?.username})</span>
          </p>
          <p className="mt-1 text-xs text-slate-600">{f.addressText}</p>
        </Link>
      ))}
    </div>
  );
};
