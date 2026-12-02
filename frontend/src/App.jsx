import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { AppRoutes } from "./routes/AppRoutes";
import { BottomNav } from "./components/BottomNav";
import { FloatingLogout } from "./components/FloatingLogout";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

function AppProviders() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <SocketProvider>
            <Toaster position="top-center" />
            <AppRoutes />
            <BottomNav />
            <FloatingLogout />
          </SocketProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default function App() {
  if (!googleClientId) {
    return <AppProviders />;
  }
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AppProviders />
    </GoogleOAuthProvider>
  );
}