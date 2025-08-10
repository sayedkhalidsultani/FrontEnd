// src/routes/PrivateRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/Shared/Store";

const PrivateRoute = ({ children, roles }) => {
  const accessToken = useAuthStore((s) => s.accessToken);
  const accessExpires = useAuthStore((s) => s.accessExpires);
  const userRoles = useAuthStore((s) => s.roles);

  const isAuthenticated =
    !!accessToken &&
    (!accessExpires || new Date(accessExpires).getTime() > Date.now());

  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (roles && roles.length > 0) {
    const hasRequiredRole = roles.some((role) => userRoles.includes(role));
    if (!hasRequiredRole) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
};

export default PrivateRoute;
