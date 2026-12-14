import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import DashboardRouter from "./pages/DashboardRouter";
import EmployeeDirectoryPage from "./pages/EmployeeDirectoryPage";
import EmployeeFormPage from "./pages/EmployeeFormPage";
import EmployeeProfilePage from "./pages/EmployeeProfilePage";
import DepartmentsPage from "./pages/DepartmentsPage";
import DesignationsPage from "./pages/DesignationsPage";
import AttendancePage from "./pages/AttendancePage";
import LeavePage from "./pages/LeavePage";
import LeaveApprovalPage from "./pages/LeaveApprovalPage";
import HolidaysPage from "./pages/HolidaysPage";
import PayrollPage from "./pages/PayrollPage";
import PayslipsPage from "./pages/PayslipsPage";
import PerformancePage from "./pages/PerformancePage";
import RecruitmentPage from "./pages/RecruitmentPage";
import CandidatesPage from "./pages/CandidatesPage";
import ReportsPage from "./pages/ReportsPage";
import NotificationsPage from "./pages/NotificationsPage";
import UsersPage from "./pages/UsersPage";
import RolesPage from "./pages/RolesPage";
import AuditLogsPage from "./pages/AuditLogsPage";
import SettingsPage from "./pages/SettingsPage";
import MyProfilePage from "./pages/MyProfilePage";
import ChangePasswordPage from "./pages/ChangePasswordPage";

function ProtectedLayout({ children, roles }) {
  return (
    <ProtectedRoute roles={roles}>
      <Layout>{children}</Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route path="/dashboard" element={<ProtectedLayout><DashboardRouter /></ProtectedLayout>} />
              <Route path="/employees" element={<ProtectedLayout roles={["ADMIN", "HR", "MANAGER"]}><EmployeeDirectoryPage /></ProtectedLayout>} />
              <Route path="/employees/new" element={<ProtectedLayout roles={["ADMIN", "HR"]}><EmployeeFormPage /></ProtectedLayout>} />
              <Route path="/employees/:id/edit" element={<ProtectedLayout roles={["ADMIN", "HR"]}><EmployeeFormPage /></ProtectedLayout>} />
              <Route path="/employees/:id" element={<ProtectedLayout roles={["ADMIN", "HR", "MANAGER"]}><EmployeeProfilePage /></ProtectedLayout>} />
              <Route path="/departments" element={<ProtectedLayout roles={["ADMIN", "HR"]}><DepartmentsPage /></ProtectedLayout>} />
              <Route path="/designations" element={<ProtectedLayout roles={["ADMIN", "HR"]}><DesignationsPage /></ProtectedLayout>} />
              <Route path="/attendance" element={<ProtectedLayout><AttendancePage /></ProtectedLayout>} />
              <Route path="/leave" element={<ProtectedLayout><LeavePage /></ProtectedLayout>} />
              <Route path="/leave-approval" element={<ProtectedLayout roles={["ADMIN", "HR", "MANAGER"]}><LeaveApprovalPage /></ProtectedLayout>} />
              <Route path="/holidays" element={<ProtectedLayout><HolidaysPage /></ProtectedLayout>} />
              <Route path="/payroll" element={<ProtectedLayout roles={["ADMIN", "HR"]}><PayrollPage /></ProtectedLayout>} />
              <Route path="/payslips" element={<ProtectedLayout><PayslipsPage /></ProtectedLayout>} />
              <Route path="/performance" element={<ProtectedLayout><PerformancePage /></ProtectedLayout>} />
              <Route path="/recruitment" element={<ProtectedLayout roles={["ADMIN", "HR"]}><RecruitmentPage /></ProtectedLayout>} />
              <Route path="/candidates" element={<ProtectedLayout roles={["ADMIN", "HR"]}><CandidatesPage /></ProtectedLayout>} />
              <Route path="/reports" element={<ProtectedLayout roles={["ADMIN", "HR", "MANAGER"]}><ReportsPage /></ProtectedLayout>} />
              <Route path="/notifications" element={<ProtectedLayout><NotificationsPage /></ProtectedLayout>} />
              <Route path="/users" element={<ProtectedLayout roles={["ADMIN"]}><UsersPage /></ProtectedLayout>} />
              <Route path="/roles" element={<ProtectedLayout roles={["ADMIN"]}><RolesPage /></ProtectedLayout>} />
              <Route path="/audit-logs" element={<ProtectedLayout roles={["ADMIN"]}><AuditLogsPage /></ProtectedLayout>} />
              <Route path="/settings" element={<ProtectedLayout roles={["ADMIN"]}><SettingsPage /></ProtectedLayout>} />
              <Route path="/profile" element={<ProtectedLayout><MyProfilePage /></ProtectedLayout>} />
              <Route path="/change-password" element={<ProtectedLayout><ChangePasswordPage /></ProtectedLayout>} />

              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
