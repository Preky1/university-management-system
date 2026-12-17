import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Search, Calendar, BarChart2,
  FileText, CreditCard, Receipt, MessageSquare, User,
  X, LogOut,
} from 'lucide-react';
import { useAuth, authStore } from '../../store/authStore';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',         label: 'Dashboard',          icon: LayoutDashboard },
  { to: '/my-courses',        label: 'My Courses',         icon: BookOpen },
  { to: '/available-courses', label: 'Available Courses',  icon: Search },
  { to: '/attendance',        label: 'Attendance',         icon: Calendar },
  { to: '/marks',             label: 'My Marks',           icon: BarChart2 },
  { to: '/invoices',          label: 'Invoices',           icon: FileText },
  { to: '/pay-fees',          label: 'Pay Fees',           icon: CreditCard },
  { to: '/payment-reports',   label: 'Payment Reports',    icon: Receipt },
  { to: '/requests',          label: 'Requests',           icon: MessageSquare },
  { to: '/profile',           label: 'My Profile',         icon: User },
];

interface Props { isOpen: boolean; onClose: () => void; }

export default function Sidebar({ isOpen, onClose }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile as Record<string, unknown> | null;

  const displayName = profile
    ? `${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim()
    : user?.username ?? 'Student';
  const registrationNo = (profile?.registration_number as string) || user?.username || '';

  const handleLogout = () => {
    authStore.logout();
    navigate('/login');
  };

  return (
    <aside
      className={clsx(
        'fixed inset-y-0 left-0 z-30 flex flex-col transition-transform duration-300',
        'lg:translate-x-0 lg:static lg:z-auto',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'w-64'
      )}
      style={{ background: '#1a2235', borderRight: '1px solid #2d3748' }}
    >
      {/* Profile section */}
      <div className="p-5 border-b" style={{ borderColor: '#2d3748' }}>
        {/* Close button mobile */}
        <div className="flex justify-end mb-3 lg:hidden">
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center">
          <div
            className="w-20 h-20 rounded-full border-4 border-blue-500 flex items-center justify-center text-2xl font-bold text-white mb-3"
            style={{ background: 'linear-gradient(135deg,#1d4ed8,#7c3aed)' }}
          >
            {displayName[0]?.toUpperCase() ?? 'S'}
          </div>
          <p className="text-xl font-bold text-white tracking-wide">{registrationNo}</p>
          <p className="text-sm text-gray-300 mt-0.5">{displayName}</p>
          {profile?.campus && (
            <p className="text-xs text-gray-500 mt-0.5">{profile.campus as string} Campus</p>
          )}
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-full text-sm font-semibold text-white transition-all"
          style={{ background: 'linear-gradient(90deg,#2563eb,#3b82f6)' }}
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      {/* Faculty / Programme info */}
      <div className="p-4 border-b space-y-2" style={{ borderColor: '#2d3748' }}>
        {profile?.department_name && (
          <div className="sidebar-info-block">
            <p className="label-cyan">Faculty</p>
            <p className="text-sm text-gray-200">{profile.department_name as string}</p>
          </div>
        )}
        {profile?.programme_name && (
          <div className="sidebar-info-block">
            <p className="label-cyan">Programme</p>
            <p className="text-sm text-gray-200">{profile.programme_name as string}</p>
          </div>
        )}
        {profile?.year_of_study && (
          <div className="sidebar-info-block">
            <p className="label-cyan">Year</p>
            <p className="text-sm text-gray-200">Year {profile.year_of_study as number}</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium mb-0.5 transition-colors',
                isActive
                  ? 'text-white font-semibold'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              )
            }
            style={({ isActive }) =>
              isActive
                ? { background: 'linear-gradient(90deg,rgba(37,99,235,0.3),rgba(37,99,235,0.1))', borderLeft: '3px solid #3b82f6', paddingLeft: '10px' }
                : {}
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
