import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { useTranslation } from "react-i18next";
import toast from "react-hot-toast";
import { googleLoginUser, loginUser, registerUser } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";
import { LanguageSwitcher } from "../../components/LanguageSwitcher";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
const apiBaseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const AuthPage = () => {
  const { t } = useTranslation();
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { applyAuthSession, refreshMe } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const navigateByRole = useCallback(
    (loggedUser) => {
      if (!loggedUser || loggedUser.role === "none") {
        navigate("/role");
      } else if (loggedUser.role === "family") {
        navigate("/family/home");
      } else if (loggedUser.role === "helper") {
        navigate("/helper/schedule");
      } else if (loggedUser.role === "admin") {
        navigate("/admin");
      }
    },
    [navigate]
  );

  useEffect(() => {
    const googleToken = searchParams.get("googleToken");
    const googleError = searchParams.get("googleError");
    if (!googleToken && !googleError) return;

    if (googleError) {
      toast.error(googleError);
      setSearchParams({}, { replace: true });
      return;
    }

    if (googleToken) {
      applyAuthSession({ token: googleToken });
      setSearchParams({}, { replace: true });
      refreshMe()
        .then((loggedUser) => {
          toast.success(t("auth.googleSuccess"));
          navigateByRole(loggedUser);
        })
        .catch(() => toast.error(t("auth.googleFailed")));
    }
  }, [searchParams, setSearchParams, applyAuthSession, refreshMe, navigateByRole, t]);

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
      toast.success(mode === "login" ? t("auth.loggedIn") : t("auth.accountCreated"));
      navigateByRole(authData?.user);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const idToken = credentialResponse?.credential;
    if (!idToken) {
      toast.error(t("auth.googleFailed"));
      return;
    }
    setSubmitting(true);
    try {
      const res = await googleLoginUser(idToken);
      const authData = res.data?.data;
      applyAuthSession(authData);
      await refreshMe();
      toast.success(t("auth.googleSuccess"));
      navigateByRole(authData?.user);
    } catch (err) {
      toast.error(err.message || t("auth.googleFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleRedirect = () => {
    window.location.href = `${apiBaseUrl}/auth/google`;
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === "login" ? t("login") : t("signup")}
          </h1>
          <LanguageSwitcher />
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("auth.username")}
            </label>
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
              <label className="block text-sm font-semibold text-slate-700">
                {t("auth.phoneOptional")}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3.5"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700">
              {t("auth.password")}
            </label>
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
            {submitting
              ? t("common.pleaseWait")
              : mode === "login"
                ? t("login")
                : t("auth.createAccount")}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-semibold uppercase text-slate-400">
            {t("auth.or")}
          </span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <div className="flex flex-col items-center gap-2.5">
          {googleClientId ? (
            <>
              <div className="flex w-full justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => toast.error(t("auth.googleFailed"))}
                  width="340"
                  text="continue_with"
                  shape="rectangular"
                />
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleRedirect}
                className="text-xs font-semibold text-slate-500 underline hover:text-[#0F766E]"
              >
                {t("auth.continueWithGoogleRedirect")}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleRedirect}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <span>{t("auth.continueWithGoogle")}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-4 min-h-[44px] w-full text-center text-sm font-semibold text-[#0F766E]"
        >
          {mode === "login" ? t("auth.needAccount") : t("auth.haveAccount")}
        </button>
      </div>
    </div>
  );
};
