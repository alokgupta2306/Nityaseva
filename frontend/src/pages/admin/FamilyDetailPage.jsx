import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { getAdminFamilies, setUserStatus } from "../../api/admin";
import { StatusChip } from "../../components/StatusChip";
import { formatINR } from "../../utils/format";

export const FamilyDetailPage = () => {
  const { id } = useParams();
  const [family, setFamily] = useState(null);

  const load = () => {
    getAdminFamilies()
      .then((r) => {
        const all = r.data?.data?.families || [];
        setFamily(all.find((item) => String(item._id) === String(id)) || null);
      })
      .catch((err) => toast.error(err.message));
  };

  useEffect(() => {
    load();
  }, [id]);

  const toggleStatus = async () => {
    if (!family?.user?._id) return;
    const nextStatus = family.user.status === "suspended" ? "active" : "suspended";
    await setUserStatus(family.user._id, nextStatus);
    toast.success(`Account ${nextStatus}`);
    load();
  };

  if (!family) {
    return (
      <div className="mx-auto max-w-xl px-4 py-6">
        <p className="text-sm text-slate-600">Loading family record...</p>
        <Link to="/admin/families" className="mt-3 inline-block text-xs font-bold text-[#0F766E]">
          ← Back to Families
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
      <Link to="/admin/families" className="inline-block text-xs font-bold text-[#0F766E]">
        ← Back to Families
      </Link>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">{family.name}</h1>
          <StatusChip status={family.user?.status || "active"} />
        </div>
        <p className="text-xs text-slate-500">Username: {family.user?.username} • Phone: {family.user?.phone || "N/A"}</p>
        <p className="text-sm text-slate-700">{family.addressText}</p>
        <p className="text-xs text-slate-600">
          Tasks: {(family.tasks || []).join(", ")} • Budget: {formatINR(family.budgetMonthly)}/mo
        </p>
        <button
          type="button"
          onClick={toggleStatus}
          className="mt-3 min-h-[42px] rounded-xl border border-slate-300 px-4 text-xs font-bold"
        >
          {family.user?.status === "suspended" ? "Activate Account" : "Suspend Account"}
        </button>
      </div>
    </div>
  );
};