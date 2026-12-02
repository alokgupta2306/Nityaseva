import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";

export const AdminLoginPage = () => {
  const [username, setUsername] = useState("admin_pilot");
  const [password, setPassword] = useState("");
  const { setUser, refreshMe } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await loginUser({ username, password });
      const u = res.data?.data?.user;
      if (u?.role !== "admin") {
        toast.error("Admin account required");
        return;
      }
      setUser(u);
      await refreshMe();
      navigate("/admin");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4">
      <form onSubmit={handleLogin} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Admin Sign In</h1>
        <div>
          <label className="block text-sm font-semibold">Username</label>
          <input required value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <div>
          <label className="block text-sm font-semibold">Password</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3" />
        </div>
        <button type="submit" className="min-h-[48px] w-full rounded-xl bg-[#0F766E] font-bold text-white">
          Sign In to Admin
        </button>
      </form>
    </div>
  );
};