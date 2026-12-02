import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { getAdminFamilies, deleteFamily, restoreFamily } from "../../api/admin";

export const FamiliesPage = () => {
  const { t } = useTranslation();
  const [list, setList] = useState([]);

  const load = () => {
    getAdminFamilies()
      .then((r) => setList(r.data?.data?.families || []))
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const removeFamily = async (f) => {
    if (!window.confirm(`Suspend ${f.name} now and delete permanently after 5 days?`)) return;
    try {
      await deleteFamily(f._id);
      toast.success("Family suspended. Deletes in 5 days.");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const restore = async (f) => {
    try {
      await restoreFamily(f._id);
      toast.success("Family restored");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 px-4 py-6">
      <h1 className="text-2xl font-bold text-slate-900">{t("admin.familiesDirectory")}</h1>
      {list.map((f) => {
        const deleteDate = f.user?.deletionScheduledAt
          ? new Date(f.user.deletionScheduledAt).toLocaleDateString("en-IN", {
              timeZone: "Asia/Kolkata",
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : null;

        return (
          <div
            key={f._id}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
          >
            <Link to={`/admin/families/${f._id}`} className="flex-1 hover:text-[#0F766E]">
              <p className="font-bold text-slate-900">
                {f.name}{" "}
                <span className="text-xs font-normal text-slate-500">({f.user?.username})</span>
              </p>
              <p className="mt-1 text-xs text-slate-600">{f.addressText}</p>
              {deleteDate && (
                <p className="mt-1 text-xs font-semibold text-red-600">
                  Suspended. Deletes on {deleteDate}
                </p>
              )}
            </Link>
            <div className="flex items-center gap-2">
              {deleteDate ? (
                <button
                  type="button"
                  onClick={() => restore(f)}
                  className="min-h-[38px] rounded-xl border border-green-400 px-3 text-xs font-bold text-green-700"
                >
                  Restore
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => removeFamily(f)}
                  className="min-h-[38px] rounded-xl border border-red-300 px-3 text-xs font-bold text-red-600"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};