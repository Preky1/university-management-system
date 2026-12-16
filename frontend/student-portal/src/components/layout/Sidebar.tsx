import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Search, Calendar, BarChart2,
  FileText, CreditCard, Receipt, MessageSquare, User, X,
} from 'lucide-react';
import { useAuth } from '../../store/authStore';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',          label: 'Dashboard',          icon: LayoutDashboard },
  { to: '/my-courses',         label: 'My Courses',         icon: BookOpen },
  { to: '/available-courses',  label: 'Available Courses',  icon: Search },
  { to: '/attendance',         label: 'Attendance',         icon: Calendar },
  { to: '/marks',              label: 'My Marks',           icon: BarChart2 },
  { to: '/invoices',           label: 'Invoices',           icon: FileText },
  { to: '/pay-fees',           label: 'Pay Fees',           icon: CreditCard },
  { to: '/payment-reports',    label: 'Payment Reports',    icon: Receipt },
  { to: '/requests',           label: 'Requests',           icon: MessageSquare },
  { to: '/profile',            label: 'My Profile',         icon: User },
];

interface Props { isOpen: boolean; onClose: () => void; }

export default function Sidebar({ isOpen, onClose }: Props) {
  const { user } = useAuth();

  return (
    <aside
      className={clsx(
        'fixed inset-y-0 left-0 z-30 w-64 bg-navy-900 text-white flex flex-col transition-transform duration-300',
        'lg:translate-x-0 lg:static lg:z-auto',
        isOpen ? 'translate-x-0' : '-translate-x-full'
      )}
      style={{ backgroundColor: '#152b47' }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-blue-300 tracking-widest uppercase">UMIS</span>
          <div className="text-sm font-bold text-white leading-tight mt-0.5">Student Portal</div>
        </div>
        <button onClick={onClose} className="lg:hidden text-white/60 hover:text-white">
          <X size={20} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-0.5 transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info */}
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center text-sm font-bold">
            {user?.profile
              ? String((user.profile as Record<string, unknown>).first_name ?? '?')[0].toUpperCase()
              : user?.username?.[0]?.toUpperCase() ?? 'S'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {user?.profile
                ? `${(user.profile as Record<string, unknown>).first_name} ${(user.profile as Record<string, unknown>).last_name}`
                : user?.username}
            </p>
            <p className="text-xs text-white/50 truncate">{user?.username}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
