import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import PrivateRoute from "../routes/PrivateRoute";
import Layout from "../components/shared/Layout";
import DashboardContent from "../components/ui/DashboardContent";
import AdminContent from "../components/ui/AdminContent";
import CountryProfile from "../components/ui/CountryProfile";
import Analyze from "../components/ui/Analyze";
import Indicators from "../components/ui/Indicators";
import Users from "../components/ui/Users";
import ChangePassword from "../components/ui/ChangePassword";
import AuthAwareFallback from "../components/shared/AuthAwareFallback";
import RegisterUser from "../components/ui/RegisterUser";

const AppRouter = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Protected Layout */}
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="dashboard" element={<DashboardContent />}>
          <Route index element={<Navigate to="CountryProfile" replace />} />
          <Route path="CountryProfile" element={<CountryProfile />} />
          <Route path="Analyze" element={<Analyze />} />
        </Route>
        <Route path="change-password" element={<ChangePassword />} />

        {/* /admin/* (admin-only) */}
        <Route
          path="admin"
          element={
            <PrivateRoute roles={["Admin"]}>
              <AdminContent />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="indicators" replace />} />
          <Route path="indicators" element={<Indicators />} />
          <Route path="users" element={<Users />} />
          <Route path="register" element={<RegisterUser />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRouter;
