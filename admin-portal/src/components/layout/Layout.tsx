import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Shield, Building2, BookOpen, Menu, X, LogOut, Bell } from 'lucide-react';
import { useAuth, authStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',   label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/users',       label: 'Users',         icon: Users },
  { to: '/roles',       label: 'Roles',         icon: Shield },
  { to: '/faculties',   label: 'Faculties',     icon: Building2 },
  { to: '/programmes',  label: 'Programmes',    icon: BookOpen },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {open && <div className="fixed inset-0 z-20 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={clsx(
        'fixed inset-y-0 left-0 z-30 w-64 flex flex-col transition-transform duration-300',
        'lg:translate-x-0 lg:static lg:z-auto',
        open ? 'translate-x-0' : '-translate-x-full'
      )} style={{ backgroundColor: '#312e81' }}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div>
            <span className="text-xs font-semibold text-indigo-300 tracking-widest uppercase">UMIS</span>
            <div className="text-sm font-bold text-white mt-0.5">Admin Portal</div>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden text-white/60 hover:text-white"><X size={20} /></button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-0.5 transition-colors',
                isActive ? 'bg-indigo-500 text-white' : 'text-white/70 hover:text-white hover:bg-white/10'
              )}>
              <Icon size={18} />{label}
            </NavLink>
          ))}
        </nav>
        <div className="px-4 py-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-400 flex items-center justify-center text-sm font-bold text-white">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user?.username}</p>
              <p className="text-xs text-white/50 truncate">{user?.roleDisplay}</p>
            </div>
            <button onClick={() => { authStore.logout(); navigate('/login'); }} className="text-white/50 hover:text-white">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 h-16 flex items-center justify-between flex-shrink-0">
          <button onClick={() => setOpen(true)} className="lg:hidden text-gray-500"><Menu size={22} /></button>
          <div className="text-sm font-semibold text-gray-900 hidden md:block">Administration Control Panel</div>
          <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg"><Bell size={20} /></button>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
