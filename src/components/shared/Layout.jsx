import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

const Layout = () => (
  <div className="flex flex-col min-h-screen ">
    <Header />
    <div className="flex flex-1 overflow-hidden ">
      <aside className="w-64 flex-shrink-0  ">
        <Sidebar />
      </aside>
      <div className="flex-1 overflow-y-auto p-4   ">
        <Outlet /> {/* child page renders here */}
      </div>
    </div>

    <Footer />
  </div>
);

export default Layout;
