import { Routes, Route, Navigate, Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import MonitoringPage from './pages/monitoring/MonitoringPage';
import LogsPage from './pages/logs/LogsPage';
import PasswordResetsPage from './pages/monitoring/PasswordResetsPage';
import { Monitor, Activity, FileText, Terminal, LogOut, Menu, X, Key } from 'lucide-react';
import { authStore, useAuth } from './store/authStore';
import clsx from 'clsx';

// ── Layout ────────────────────────────────────────────────
function Layout() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const nav = [
    { to: '/dashboard',      label: 'Dashboard',       icon: Monitor  },
    { to: '/monitoring',     label: 'System Health',   icon: Activity },
    { to: '/password-resets',label: 'Password Resets', icon: Key      },
    { to: '/logs',           label: 'Audit Logs',      icon: FileText },
  ];

  return (
    <div className="flex h-screen bg-gray-900 overflow-hidden">
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/70 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-30 w-60 flex flex-col border-r border-gray-700/50 transition-transform duration-300',
          'lg:translate-x-0 lg:static lg:z-auto',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{ backgroundColor: '#0f172a' }}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-700/50">
          <div>
            <div className="flex items-center gap-2">
              <Terminal size={16} className="text-cyan-400" />
              <span className="text-sm font-bold text-white">IT Control</span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">System Portal</p>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden text-gray-500 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 py-4 px-3">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-0.5',
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-400'
                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-gray-700/50 flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-200 truncate">{user?.username}</p>
            <p className="text-xs text-gray-500">IT Support</p>
          </div>
          <button
            onClick={() => { authStore.logout(); navigate('/login'); }}
            className="text-gray-500 hover:text-red-400"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 bg-gray-800/50 border-b border-gray-700/50 flex items-center px-4 gap-3">
          <button onClick={() => setOpen(true)} className="lg:hidden text-gray-400">
            <Menu size={20} />
          </button>
          <span className="text-sm text-gray-400">UMIS IT Control Portal</span>
          <span className="ml-auto flex items-center gap-2 text-xs text-cyan-400">
            <Activity size={12} /> Live
          </span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

// ── Router ────────────────────────────────────────────────
export default function App() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route
        path="/login"
        element={!isAuthenticated ? <LoginPage /> : <Navigate to="/dashboard" replace />}
      />
      <Route
        path="/"
        element={isAuthenticated ? <Layout /> : <Navigate to="/login" replace />}
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"       element={<DashboardPage />} />
        <Route path="monitoring"      element={<MonitoringPage />} />
        <Route path="password-resets" element={<PasswordResetsPage />} />
        <Route path="logs"            element={<LogsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
