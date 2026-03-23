import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";

import LoginPage from "./pages/auth/LoginPage";

import SuperAdminLayout from "./pages/super-admin/Layout";
import SADashboard from "./pages/super-admin/Dashboard";
import SAGyms from "./pages/super-admin/Gyms";
import SAUsers from "./pages/super-admin/Users";
import SAPayments from "./pages/super-admin/Payments";
import SATickets from "./pages/super-admin/Tickets";
import SASettings from "./pages/super-admin/Settings";

import GymAdminLayout from "./pages/gym-admin/Layout";
import GADashboard from "./pages/gym-admin/Dashboard";
import GAMembers from "./pages/gym-admin/Members";
import GAMemberDetail from "./pages/gym-admin/MemberDetail";
import GAPlans from "./pages/gym-admin/Plans";
import GAAttendance from "./pages/gym-admin/Attendance";
import GAPayments from "./pages/gym-admin/Payments";
import GAReports from "./pages/gym-admin/Reports";
import GATickets from "./pages/gym-admin/Tickets";
import GASettings from "./pages/gym-admin/Settings";

import PublicGymPage from "./pages/public/GymPage";

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><span className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-page"><span className="spinner" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "super_admin" ? "/admin" : "/gym"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />

          <Route path="/admin" element={
            <ProtectedRoute roles={["super_admin"]}><SuperAdminLayout /></ProtectedRoute>
          }>
            <Route index element={<SADashboard />} />
            <Route path="gyms" element={<SAGyms />} />
            <Route path="users" element={<SAUsers />} />
            <Route path="payments" element={<SAPayments />} />
            <Route path="tickets" element={<SATickets />} />
            <Route path="settings" element={<SASettings />} />
          </Route>

          <Route path="/gym" element={
            <ProtectedRoute roles={["gym_admin", "staff"]}><GymAdminLayout /></ProtectedRoute>
          }>
            <Route index element={<GADashboard />} />
            <Route path="members" element={<GAMembers />} />
            <Route path="members/:id" element={<GAMemberDetail />} />
            <Route path="plans" element={<GAPlans />} />
            <Route path="attendance" element={<GAAttendance />} />
            <Route path="payments" element={<GAPayments />} />
            <Route path="reports" element={<GAReports />} />
            <Route path="tickets" element={<GATickets />} />
            <Route path="settings" element={<GASettings />} />
          </Route>

          <Route path="/g/:slug" element={<PublicGymPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
