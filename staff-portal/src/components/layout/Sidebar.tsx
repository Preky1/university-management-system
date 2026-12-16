import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BookOpen, Calendar, BarChart2, CheckSquare, FileText, DollarSign, Users, X } from 'lucide-react';
import { useAuth } from '../../store/authStore';
import clsx from 'clsx';

const getNavItems = (role: string) => {
  const base = [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }];
  if (role === 'lecturer') return [...base,
    { to: '/my-courses', label: 'My Courses', icon: BookOpen },
    { to: '/attendance', label: 'Attendance', icon: Calendar },
    { to: '/marks-entry', label: 'Marks Entry', icon: BarChart2 },
  ];
  if (role === 'head_of_department') return [...base,
    { to: '/hod/courses', label: 'Department Courses', icon: BookOpen },
    { to: '/hod/grade-sheets', label: 'Grade Sheets', icon: CheckSquare },
    { to: '/requests', label: 'Student Requests', icon: FileText },
  ];
  if (role === 'academic_registrar') return [...base,
    { to: '/hod/grade-sheets', label: 'Grade Sheets', icon: CheckSquare },
    { to: '/requests', label: 'All Requests', icon: FileText },
  ];
  if (role === 'accountant' || role === 'finance_manager') return [...base,
    { to: '/finance', label: 'Finance', icon: DollarSign },
  ];
  if (role === 'dean') return [...base,
    { to: '/hod/courses', label: 'Faculty Courses', icon: BookOpen },
    { to: '/hod/grade-sheets', label: 'Grade Sheets', icon: CheckSquare },
  ];
  return [...base, { to: '/requests', label: 'Requests', icon: FileText }];
};

export default function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { user } = useAuth();
  const navItems = getNavItems(user?.role || '');

  return (
    <aside className={clsx(
      'fixed inset-y-0 left-0 z-30 w-64 flex flex-col transition-transform duration-300',
      'lg:translate-x-0 lg:static lg:z-auto',
      isOpen ? 'translate-x-0' : '-translate-x-full'
    )} style={{ backgroundColor: '#1a3350' }}>
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
        <div>
          <span className="text-xs font-semibold text-teal-300 tracking-widest uppercase">UMIS</span>
          <div className="text-sm font-bold text-white mt-0.5">Staff Portal</div>
        </div>
        <button onClick={onClose} className="lg:hidden text-white/60 hover:text-white"><X size={20} /></button>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={onClose}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-0.5 transition-colors',
              isActive ? 'bg-teal-600 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
            )}>
            <Icon size={18} />{label}
          </NavLink>
        ))}
      </nav>
      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-teal-500 flex items-center justify-center text-sm font-bold text-white">
            {(user?.profile as Record<string, unknown>)?.last_name ? String((user!.profile as Record<string, unknown>).last_name)[0] : user?.username?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">
              {(user?.profile as Record<string, unknown>)?.first_name as string || user?.username}
            </p>
            <p className="text-xs text-white/50 truncate">{user?.roleDisplay}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
