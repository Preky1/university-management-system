import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/authStore';
import LoginPage from './pages/auth/LoginPage';
import Layout from './components/layout/Layout';
import DashboardPage from './pages/dashboard/DashboardPage';
import CoursesPage from './pages/lecturer/CoursesPage';
import AttendancePage from './pages/lecturer/AttendancePage';
import MarksEntryPage from './pages/lecturer/MarksEntryPage';
import GradeSheetsPage from './pages/hod/GradeSheetsPage';
import HODCoursesPage from './pages/hod/HODCoursesPage';
import RequestsPage from './pages/registrar/RequestsPage';
import FinancePage from './pages/accountant/FinancePage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        {/* Lecturer */}
        <Route path="my-courses" element={<CoursesPage />} />
        <Route path="attendance" element={<AttendancePage />} />
        <Route path="marks-entry" element={<MarksEntryPage />} />
        {/* HOD */}
        <Route path="hod/courses" element={<HODCoursesPage />} />
        <Route path="hod/grade-sheets" element={<GradeSheetsPage />} />
        {/* Registrar */}
        <Route path="requests" element={<RequestsPage />} />
        {/* Accountant / Finance */}
        <Route path="finance" element={<FinancePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
