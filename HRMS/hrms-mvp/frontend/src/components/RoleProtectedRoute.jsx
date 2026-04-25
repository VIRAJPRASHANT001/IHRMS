// frontend/src/components/RoleProtectedRoute.jsx

import { Navigate, useLocation } from "react-router-dom";

function RoleProtectedRoute({ allowedRoles = [], children }) {
  const token = localStorage.getItem("token");
  const role = (localStorage.getItem("role") || "").toUpperCase();
  const location = useLocation();

  // Not logged in
  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // Logged in but not authorized
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace state={{ denied: location.pathname }} />;
  }

  return children;
}

export default RoleProtectedRoute;
