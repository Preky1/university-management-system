import { useQuery } from '@tanstack/react-query';
import { Activity, Database, Server, Users, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../store/authStore';
import api from '../../services/api';

export default function DashboardPage() {
  const { user } = useAuth();

  const { data: health, isLoading: healthLoading } = useQuery({
    queryKey: ['health'],
    queryFn: () =>
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/health`).then((r) =>
        r.json()
      ),
    refetchInterval: 30000,
  });

  const { data: users = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ['it-users'],
    queryFn: () => api.get('/users').then((r) => r.data.data),
  });

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.is_active).length;

  const stats = [
    {
      label: 'API Status',
      value: healthLoading ? '...' : health?.status === 'ok' ? 'Online' : 'Offline',
      icon: Server,
      color: health?.status === 'ok' ? 'text-cyan-400' : 'text-red-400',
    },
    {
      label: 'Database',
      value: healthLoading ? '...' : health?.db || 'unknown',
      icon: Database,
      color: health?.db === 'connected' ? 'text-green-400' : 'text-red-400',
    },
    {
      label: 'Total Users',
      value: totalUsers || '—',
      icon: Users,
      color: 'text-blue-400',
    },
    {
      label: 'Active Users',
      value: activeUsers || '—',
      icon: Activity,
      color: 'text-green-400',
    },
  ];

  const serviceChecks = [
    { name: 'Backend API',          ok: health?.status === 'ok',    detail: 'Express.js REST API' },
    { name: 'PostgreSQL Database',  ok: health?.db === 'connected', detail: 'Primary data store' },
    { name: 'Authentication',       ok: health?.status === 'ok',    detail: 'JWT token service' },
  ];

  const portalColors: Record<string, string> = {
    student: 'text-blue-400',
    staff:   'text-green-400',
    admin:   'text-purple-400',
    it:      'text-yellow-400',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Activity size={20} className="text-cyan-400" /> System Dashboard
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Welcome, {user?.username} · Real-time system status
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <Icon size={18} className={`${color} mb-3`} />
            <p className={`text-lg font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Service health */}
      <div className="card">
        <h2 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
          <Server size={14} className="text-cyan-400" /> Service Health
        </h2>
        <div className="space-y-2">
          {serviceChecks.map((s) => (
            <div key={s.name} className="flex items-center justify-between p-3 rounded-lg bg-gray-700/50">
              <div className="flex items-center gap-3">
                {s.ok
                  ? <CheckCircle size={15} className="text-green-400" />
                  : <AlertTriangle size={15} className="text-red-400" />}
                <div>
                  <p className="text-sm text-gray-200">{s.name}</p>
                  <p className="text-xs text-gray-500">{s.detail}</p>
                </div>
              </div>
              <span className={`text-xs font-mono font-bold ${s.ok ? 'text-green-400' : 'text-red-400'}`}>
                {s.ok ? 'OPERATIONAL' : 'DOWN'}
              </span>
            </div>
          ))}
        </div>
        {health?.timestamp && (
          <p className="text-xs text-gray-600 font-mono mt-3">
            Last checked: {new Date(health.timestamp).toLocaleString()}
          </p>
        )}
      </div>

      {/* Portal distribution */}
      {users.length > 0 && (
        <div className="card">
          <h2 className="text-sm font-semibold text-gray-300 mb-4">Portal Distribution</h2>
          <div className="grid grid-cols-4 gap-3">
            {['student', 'staff', 'admin', 'it'].map((portal) => {
              const count = users.filter((u) => u.portal === portal).length;
              return (
                <div key={portal} className="text-center p-3 rounded-lg bg-gray-700/50">
                  <p className={`text-xl font-bold ${portalColors[portal]}`}>{count}</p>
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
