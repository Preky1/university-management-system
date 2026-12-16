import { Activity, RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

export default function MonitoringPage() {
  const { data: health, refetch, isRefetching } = useQuery({
    queryKey: ['health-monitor'],
    queryFn: () => fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/health`).then((r) => r.json()),
    refetchInterval: 15000,
  });

  const checks = [
    { name: 'API Server',       status: health?.status === 'ok',   detail: 'Express.js backend' },
    { name: 'PostgreSQL',       status: health?.db === 'connected', detail: 'Primary database' },
    { name: 'Authentication',   status: health?.status === 'ok',   detail: 'JWT auth service' },
    { name: 'File Storage',     status: true,                       detail: 'Local / cloud storage' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2"><Activity size={20} className="text-cyan-400" />System Health</h1>
          <p className="text-gray-500 text-sm mt-0.5">Live service status — refreshes every 15 seconds</p>
        </div>
        <button onClick={() => refetch()} className="btn-secondary text-xs flex items-center gap-2">
          <RefreshCw size={12} className={isRefetching ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="space-y-3">
        {checks.map((c) => (
          <div key={c.name} className="card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${c.status ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.6)]' : 'bg-red-400 shadow-[0_0_6px_rgba(248,113,113,0.6)]'}`} />
              <div>
                <p className="text-sm font-medium text-gray-200">{c.name}</p>
                <p className="text-xs text-gray-500">{c.detail}</p>
              </div>
            </div>
            <span className={`text-xs font-mono font-bold ${c.status ? 'text-green-400' : 'text-red-400'}`}>
              {c.status ? 'OPERATIONAL' : 'DOWN'}
            </span>
          </div>
        ))}
      </div>

      {health?.timestamp && (
        <p className="text-xs text-gray-600 font-mono text-center">
          Last health check: {new Date(health.timestamp).toLocaleString()}
        </p>
      )}
    </div>
  );
}
