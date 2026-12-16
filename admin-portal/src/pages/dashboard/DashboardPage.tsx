import { useQuery } from '@tanstack/react-query';
import { Users, Shield, Building2, BookOpen, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

export default function DashboardPage() {
  const navigate = useNavigate();

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/users').then((r) => r.data.data),
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['roles'],
    queryFn: () => api.get('/users/roles').then((r) => r.data.data),
  });

  const totalUsers = users.length;
  const activeUsers = users.filter((u: Record<string, unknown>) => u.is_active).length;
  const studentCount = users.filter((u: Record<string, unknown>) => u.role === 'student').length;
  const staffCount = users.filter((u: Record<string, unknown>) => u.portal === 'staff').length;

  const stats = [
    { label: 'Total Users',    value: totalUsers,   icon: Users,     color: 'text-blue-600',   bg: 'bg-blue-50',   to: '/users' },
    { label: 'Active Accounts',value: activeUsers,  icon: Activity,  color: 'text-green-600',  bg: 'bg-green-50',  to: '/users' },
    { label: 'Students',       value: studentCount, icon: BookOpen,  color: 'text-purple-600', bg: 'bg-purple-50', to: '/users' },
    { label: 'Staff Members',  value: staffCount,   icon: Shield,    color: 'text-indigo-600', bg: 'bg-indigo-50', to: '/users' },
  ];

  // Role distribution
  const roleCounts: Record<string, number> = {};
  users.forEach((u: Record<string, unknown>) => { const r = u.role as string; roleCounts[r] = (roleCounts[r] || 0) + 1; });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Administration Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">System overview and quick controls</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg, to }) => (
          <button key={label} onClick={() => navigate(to)}
            className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-left hover:shadow-md transition-shadow">
            <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${bg} mb-3`}>
              <Icon size={20} className={color} />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Shield size={16} className="text-indigo-600" /> Roles ({roles.length})
          </h2>
          <div className="space-y-2">
            {roles.slice(0, 8).map((r: Record<string, unknown>) => (
              <div key={r.id as string} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50">
                <div>
                  <span className="text-sm font-medium text-gray-900">{r.display_name as string}</span>
                  <span className={`ml-2 badge ${r.portal === 'student' ? 'badge-blue' : r.portal === 'admin' ? 'badge-purple' : r.portal === 'it' ? 'badge-yellow' : 'badge-green'}`}>
                    {r.portal as string}
                  </span>
                </div>
                <span className="text-xs font-bold text-gray-500">
                  {roleCounts[r.name as string] || 0} users
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => navigate('/users')} className="p-3 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium text-left hover:bg-indigo-100">
              <Users size={18} className="mb-2" />Add User
            </button>
            <button onClick={() => navigate('/roles')} className="p-3 bg-purple-50 text-purple-700 rounded-lg text-sm font-medium text-left hover:bg-purple-100">
              <Shield size={18} className="mb-2" />View Roles
            </button>
            <button onClick={() => navigate('/faculties')} className="p-3 bg-teal-50 text-teal-700 rounded-lg text-sm font-medium text-left hover:bg-teal-100">
              <Building2 size={18} className="mb-2" />Faculties
            </button>
            <button onClick={() => navigate('/programmes')} className="p-3 bg-orange-50 text-orange-700 rounded-lg text-sm font-medium text-left hover:bg-orange-100">
              <BookOpen size={18} className="mb-2" />Programmes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
