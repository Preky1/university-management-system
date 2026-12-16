import { Menu, Bell, LogOut } from 'lucide-react';
import { useAuth, authStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { authStore.logout(); navigate('/login'); };
  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-6 h-16 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="lg:hidden text-gray-500"><Menu size={22} /></button>
        <div className="hidden md:block text-sm font-semibold text-gray-900">
          {(user?.profile as Record<string, unknown>)?.first_name as string || user?.username}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-lg"><Bell size={20} /></button>
        <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium text-gray-900">{user?.roleDisplay}</p>
            <p className="text-xs text-gray-400">{user?.username}</p>
          </div>
          <button onClick={handleLogout} className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"><LogOut size={18} /></button>
        </div>
      </div>
    </header>
  );
}
