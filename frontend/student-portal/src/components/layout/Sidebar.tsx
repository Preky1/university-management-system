import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Search, Calendar, BarChart2,
  FileText, CreditCard, Receipt, MessageSquare, User, X, LogOut,
} from 'lucide-react';
import { useAuth, authStore } from '../../store/authStore';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',         label: 'Dashboard',         icon: LayoutDashboard },
  { to: '/my-courses',        label: 'My Courses',        icon: BookOpen },
  { to: '/available-courses', label: 'Available Courses', icon: Search },
  { to: '/attendance',        label: 'Attendance',        icon: Calendar },
  { to: '/marks',             label: 'My Marks',          icon: BarChart2 },
  { to: '/invoices',          label: 'Invoices',          icon: FileText },
  { to: '/pay-fees',          label: 'Pay Fees',          icon: CreditCard },
  { to: '/payment-reports',   label: 'Payment Reports',   icon: Receipt },
  { to: '/requests',          label: 'Requests',          icon: MessageSquare },
  { to: '/profile',           label: 'My Profile',        icon: User },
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

  return (
    <aside
      className={clsx(
        'fixed inset-y-0 left-0 z-30 flex flex-col transition-transform duration-300 w-64',
        'lg:translate-x-0 lg:static lg:z-auto',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}
      style={{ background: '#152b47', borderRight: '1px solid #1e3a5f' }}
    >
      {/* Profile section */}
      <div className="p-5 border-b" style={{ borderColor: '#1e3a5f' }}>
        <div className="flex justify-end mb-2 lg:hidden">
          <button onClick={onClose} className="text-white/50 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Avatar */}
        <div className="flex flex-col items-center text-center">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white mb-3"
            style={{ background: '#1d4ed8', border: '3px solid #3b82f6' }}
          >
            {displayName[0]?.toUpperCase() ?? 'S'}
          </div>
          <p className="text-xl font-bold text-white tracking-wide">{registrationNo}</p>
          <p className="text-sm text-blue-200 mt-0.5">{displayName}</p>
          {profile?.campus && (
            <p className="text-xs text-blue-300/60 mt-0.5">{profile.campus as string} Campus</p>
          )}
        </div>

        {/* Logout button — your blue, pill shape */}
        <button
          onClick={() => { authStore.logout(); navigate('/login'); }}
          className="btn-primary mt-4 w-full py-2"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      {/* Faculty / Programme info blocks */}
      <div className="p-4 border-b space-y-2" style={{ borderColor: '#1e3a5f' }}>
        {profile?.department_name && (
          <div className="rounded-xl p-3" style={{ background: 'rgba(29,78,216,0.15)', borderLeft: '3px solid #1d4ed8' }}>
            <p className="text-xs font-bold text-blue-300 uppercase tracking-wide mb-0.5">Faculty</p>
            <p className="text-sm text-white">{profile.department_name as string}</p>
          </div>
        )}
        {profile?.programme_name && (
          <div className="rounded-xl p-3" style={{ background: 'rgba(29,78,216,0.15)', borderLeft: '3px solid #1d4ed8' }}>
            <p className="text-xs font-bold text-blue-300 uppercase tracking-wide mb-0.5">Programme</p>
            <p className="text-sm text-white">{profile.programme_name as string}</p>
          </div>
        )}
        {profile?.year_of_study && (
          <div className="rounded-xl p-3" style={{ background: 'rgba(29,78,216,0.15)', borderLeft: '3px solid #1d4ed8' }}>
            <p className="text-xs font-bold text-blue-300 uppercase tracking-wide mb-0.5">Year of Study</p>
            <p className="text-sm text-white">Year {profile.year_of_study as number}</p>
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
                  ? 'text-white'
                  : 'text-blue-200/70 hover:text-white hover:bg-white/10'
              )
            }
            style={({ isActive }) =>
              isActive
                ? { background: '#1d4ed8', boxShadow: '0 2px 8px rgba(29,78,216,0.4)' }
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
