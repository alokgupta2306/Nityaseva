import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { deleteUserAccount } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import { LanguageSwitcher } from "../../components/LanguageSwitcher";

export const SettingsPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete your account and personal records permanently?")) return;
    try {
      await deleteUserAccount();
      await logout();
      toast.success("Account deleted");
      navigate("/preview");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-md space-y-4 px-4 py-6 pb-24">
      <h1 className="text-2xl font-bold text-slate-900">Settings</h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <p className="text-xs text-slate-500">Signed in as</p>
          <p className="font-bold text-slate-900">{user?.username} ({user?.role})</p>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">Language</span>
          <LanguageSwitcher />
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="min-h-[48px] w-full rounded-xl border border-slate-300 font-bold text-slate-800"
        >
          Logout
        </button>

        <button
          type="button"
          onClick={handleDelete}
          className="min-h-[48px] w-full rounded-xl bg-[#DC2626] font-bold text-white"
        >
          Delete Account & Data
        </button>
      </div>
    </div>
  );
};