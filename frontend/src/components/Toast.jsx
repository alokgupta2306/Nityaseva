import { Toaster } from "react-hot-toast";

export const Toast = () => (
  <Toaster
    position="top-center"
    toastOptions={{
      duration: 3500,
      style: {
        borderRadius: "12px",
        background: "#0F172A",
        color: "#FFFFFF",
        fontSize: "14px",
        fontWeight: 600,
      },
      success: {
        iconTheme: { primary: "#16A34A", secondary: "#FFFFFF" },
      },
      error: {
        iconTheme: { primary: "#DC2626", secondary: "#FFFFFF" },
      },
    }}
  />
);