import React from "react";
import { Outlet } from "react-router-dom";

const AdminContent = () => {
  return (
    <div className="flex h-full flex-col min-h-0">
      {/* Optional: admin-specific header/subnav here */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
};
export default AdminContent;
