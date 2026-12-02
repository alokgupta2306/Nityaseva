import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser, registerUser } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import { LanguageSwitcher } from "../../components/LanguageSwitcher";

export const AuthPage = () => {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { applyAuthSession, refreshMe } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res =
        mode === "login"
          ? await loginUser({ username, password })
          : await registerUser({ username, password, phone: phone || undefined });

      const authData = res.data?.data;
      applyAuthSession(authData);
      await refreshMe();
      toast.success(mode === "login" ? "Logged in" : "Account created");

      const loggedUser = authData?.user;
      if (!loggedUser || loggedUser.role === "none") {
        navigate("/role");
      } else if (loggedUser.role === "family") {
        navigate("/family/home");
      } else if (loggedUser.role === "helper") {
        navigate("/helper/schedule");
      } else if (loggedUser.role === "admin") {
        navigate("/admin");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === "login" ? "Login" : "Sign up"}
          </h1>
          <LanguageSwitcher />
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700">Username</label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-sm font-semibold text-slate-700">Phone (optional)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full rounded-xl bg-[#0F766E] px-4 font-bold text-white disabled:opacity-50"
          >
            {submitting ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 min-h-[44px] w-full text-center text-sm font-semibold text-[#0F766E]"
        >
          {mode === "login" ? "Need an account? Sign up" : "Already have an account? Login"}
        </button>
      </div>
    </div>
  );
};