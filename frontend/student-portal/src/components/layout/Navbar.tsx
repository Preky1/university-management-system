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
      style={{ background: '#152b47', borderBottom: '1px solid #1e3a5f' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-2 mr-6">
        <button onClick={onMenuClick} className="lg:hidden text-white/60 hover:text-white mr-2">
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
               style={{ background: '#1d4ed8' }}>
            <GraduationCap size={16} className="text-white" />
          </div>
          <span className="font-bold text-white text-sm hidden sm:block tracking-wide">UMIS</span>
        </div>
      </div>

      <div className="flex-1" />

      {/* Right */}
      <div className="flex items-center gap-2">
        <button className="relative p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-400 rounded-full" />
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-white/20">
          <div
            className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold text-white"
            style={{ background: '#1d4ed8', borderColor: '#3b82f6' }}
          >
            {(user?.profile as Record<string, unknown>)?.first_name
              ? String((user!.profile as Record<string, unknown>).first_name)[0].toUpperCase()
              : user?.username?.[0]?.toUpperCase() ?? 'S'}
          </div>
        </div>

        <button
          onClick={() => { authStore.logout(); navigate('/login'); }}
          className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          title="Logout"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
