import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const RoleRoute = ({ allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="p-6 text-center text-slate-600">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    if (user.role === "none") return <Navigate to="/role" replace />;
    if (user.role === "family") return <Navigate to="/family/home" replace />;
    if (user.role === "helper") return <Navigate to="/helper/schedule" replace />;
    if (user.role === "admin") return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
};