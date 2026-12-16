import { Menu, Bell, LogOut } from 'lucide-react';
import { useAuth, authStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

interface Props { onMenuClick: () => void; }

export default function Header({ onMenuClick }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    authStore.logout();
    navigate('/login');
  };

  const displayName = user?.profile
    ? `${(user.profile as Record<string, unknown>).first_name} ${(user.profile as Record<string, unknown>).last_name}`
    : user?.username ?? '';

  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-6 h-16 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden text-gray-500 hover:text-gray-700">
          <Menu size={22} />
        </button>
        <div className="hidden md:block">
          <span className="text-sm text-gray-500">Welcome back, </span>
          <span className="text-sm font-semibold text-gray-900">
            {(user?.profile as Record<string, unknown>)?.first_name as string || user?.username}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-900 leading-tight">{displayName}</p>
            <p className="text-xs text-gray-400">{user?.roleDisplay || 'Student'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
