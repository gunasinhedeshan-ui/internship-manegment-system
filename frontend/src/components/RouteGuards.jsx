import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export function ProtectedRoute() {
  const {
    isAuthenticated,
    loading,
  } = useAuth();

  if (loading) {
    return (
      <div className="screen-message">
        Loading application...
      </div>
    );
  }

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
}

export function RoleRoute({ allowedRole }) {
  const { user } = useAuth();

  return user?.role === allowedRole
    ? <Outlet />
    : <Navigate to="/unauthorized" replace />;
}