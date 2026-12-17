import { Menu, Bell, LogOut } from 'lucide-react';
import { useAuth, authStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

interface Props { onMenuClick: () => void; }

export default function Navbar({ onMenuClick }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <header
      className="h-14 flex items-center px-4 md:px-6 flex-shrink-0 z-30"
      style={{ background: '#1a2235', borderBottom: '1px solid #2d3748' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mr-6">
        <button onClick={onMenuClick} className="lg:hidden text-gray-400 hover:text-white mr-2">
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <GraduationCap size={16} className="text-white" />
          </div>
          <span className="font-bold text-white text-sm hidden sm:block">UMIS</span>
        </div>
      </div>

      <div className="flex-1" />

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Bell */}
        <button className="relative p-2 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full border-2 border-blue-500 flex items-center justify-center text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)' }}
          >
            {(user?.profile as Record<string, unknown>)?.first_name
              ? String((user!.profile as Record<string, unknown>).first_name)[0].toUpperCase()
              : user?.username?.[0]?.toUpperCase() ?? 'S'}
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={() => { authStore.logout(); navigate('/login'); }}
          className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-900/20 transition-colors"
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
