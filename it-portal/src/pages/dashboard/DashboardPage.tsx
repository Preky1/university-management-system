import { useQuery } from '@tanstack/react-query';
import { Activity, Database, Server, Users, CheckCircle, AlertTriangle } from 'lucide-react';
import api from '../../services/api';

export default function DashboardPage() {
  const { data: health, isLoading } = useQuery({
    queryKey: ['health'],
    queryFn: () => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/health`).then((r) => r.json()),
    refetchInterval: 30000,
  });

  const { data: users } = useQuery({
    queryKey: ['it-users'],
    queryFn: () => api.get('/users').then((r) => r.data.data),
  });

  const stats = [
    { label: 'API Status',    value: health?.status === 'ok' ? 'Online' : 'Offline', icon: Server,   color: health?.status === 'ok' ? 'text-cyan-400' : 'text-red-400' },
    { label: 'Database',      value: health?.db || 'unknown',                         icon: Database, color: health?.db === 'connected' ? 'text-green-400' : 'text-red-400' },
    { label: 'Total Users',   value: users?.length ?? '—',                            icon: Users,    color: 'text-blue-400' },
    { label: 'Active Users',  value: users?.filter((u: Record<string, unknown>) => u.is_active).length ?? '—', icon: Activity, color: 'text-green-400' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><Activity size={20} className="text-cyan-400" />System Dashboard</h1>
        <p className="text-gray-500 text-sm mt-0.5">Real-time system health and monitoring</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <Icon size={18} className={`${color} mb-3`} />
            <p className={`text-lg font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {!isLoading && (
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2"><Server size={14} className="text-cyan-400" />API Health Check</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-700/50">
              <div className="flex items-center gap-3">
                {health?.status === 'ok'
                  ? <CheckCircle size={16} className="text-green-400" />
                  : <AlertTriangle size={16} className="text-red-400" />}
                <span className="text-sm text-gray-200">Backend API</span>
              </div>
              <span className={`text-xs font-mono ${health?.status === 'ok' ? 'text-green-400' : 'text-red-400'}`}>
                {health?.status === 'ok' ? 'HEALTHY' : 'DOWN'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-700/50">
              <div className="flex items-center gap-3">
                {health?.db === 'connected'
                  ? <CheckCircle size={16} className="text-green-400" />
                  : <AlertTriangle size={16} className="text-red-400" />}
                <span className="text-sm text-gray-200">PostgreSQL Database</span>
              </div>
              <span className={`text-xs font-mono ${health?.db === 'connected' ? 'text-green-400' : 'text-red-400'}`}>
                {health?.db?.toUpperCase() || 'UNKNOWN'}
              </span>
            </div>
            {health?.timestamp && (
              <p className="text-xs text-gray-600 font-mono">Last checked: {new Date(health.timestamp).toLocaleTimeString()}</p>
            )}
          </div>
        </div>
      )}

      {/* Portal access summary */}
      {users && (
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">Portal Distribution</h2>
          <div className="grid grid-cols-4 gap-3">
            {['student', 'staff', 'admin', 'it'].map((portal) => {
              const count = users.filter((u: Record<string, unknown>) => u.portal === portal).length;
              const colors: Record<string, string> = { student: 'text-blue-400', staff: 'text-green-400', admin: 'text-purple-400', it: 'text-yellow-400' };
              return (
                <div key={portal} className="text-center p-3 rounded-lg bg-gray-700/50">
                  <p className={`text-xl font-bold ${colors[portal]}`}>{count}</p>
                  <p className="text-xs text-gray-500 capitalize mt-0.5">{portal}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
