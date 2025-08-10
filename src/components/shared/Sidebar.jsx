import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../../store/Shared/Store";

const Sidebar = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const clearSession = useAuthStore((s) => s.clearSession);
  const isAdmin = useAuthStore((s) => s.hasRole("Admin"));

  const handleLogout = () => {
    clearSession(); // reset auth (and persisted)
    queryClient.clear(); // clear react-query cache
    navigate("/login", { replace: true });
  };

  return (
    <aside className="w-62  bg-gray-100 p-6  flex flex-col h-full   border-b-gray-500 ">
      <nav className="space-y-2 flex-1">
        <NavLink to="/dashboard" end>
          Dashboard
        </NavLink>

        <div className="flex flex-col space-y-2 p-3 mt-2  ">
          <NavLink to="/dashboard/CountryProfile">Country Profile</NavLink>
          <NavLink to="/dashboard/Analyze">Analyze</NavLink>
        </div>

        <NavLink to="/change-password">Change Password</NavLink>

        {isAdmin && (
          <>
            <NavLink to="/admin" className="flex">
              Admin
            </NavLink>
            <div className="ml-4 pl-3 border-l border-gray-200 flex flex-col space-y-1">
              <NavLink to="/admin/indicators">Indicators</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
              <NavLink to="/admin/register">Register User</NavLink>
            </div>
          </>
        )}
      </nav>

      <button
        onClick={handleLogout}
        className="mt-auto rounded border px-1 py-2 text-sm font-medium cursor-pointer hover:bg-gray-200"
      >
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;
