import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './store/authStore';
import LoginPage from './pages/auth/LoginPage';
import ApplicationFormPage from './pages/auth/ApplicationFormPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import CoursesPage from './pages/courses/CoursesPage';
import CourseDetailPage from './pages/courses/CourseDetailPage';
import AvailableCoursesPage from './pages/courses/AvailableCoursesPage';
import AttendancePage from './pages/attendance/AttendancePage';
import MarksPage from './pages/marks/MarksPage';
import InvoicesPage from './pages/finance/InvoicesPage';
import PayFeesPage from './pages/finance/PayFeesPage';
import PaymentReportsPage from './pages/finance/PaymentReportsPage';
import RequestsPage from './pages/requests/RequestsPage';
import ProfilePage from './pages/profile/ProfilePage';
import Layout from './components/layout/Layout';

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
      {/* Public routes */}
      <Route path="/login"  element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/apply"  element={<ApplicationFormPage />} />

      {/* Protected routes */}
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"         element={<DashboardPage />} />
        <Route path="my-courses"        element={<CoursesPage />} />
        <Route path="my-courses/:id"    element={<CourseDetailPage />} />
        <Route path="available-courses" element={<AvailableCoursesPage />} />
        <Route path="attendance"        element={<AttendancePage />} />
        <Route path="marks"             element={<MarksPage />} />
        <Route path="invoices"          element={<InvoicesPage />} />
        <Route path="pay-fees"          element={<PayFeesPage />} />
        <Route path="payment-reports"   element={<PaymentReportsPage />} />
        <Route path="requests"          element={<RequestsPage />} />
        <Route path="profile"           element={<ProfilePage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
