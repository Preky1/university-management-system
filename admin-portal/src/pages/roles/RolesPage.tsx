import { useQuery } from '@tanstack/react-query';
import { Shield } from 'lucide-react';
import api from '../../services/api';

interface Role { id: string; name: string; display_name: string; portal: string; description: string; }

const portalColor: Record<string, string> = { student: 'badge-blue', staff: 'badge-green', admin: 'badge-purple', it: 'badge-yellow' };

export default function RolesPage() {
  const { data: roles = [], isLoading } = useQuery<Role[]>({
    queryKey: ['roles'],
    queryFn: () => api.get('/users/roles').then((r) => r.data.data),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>;

  const portals = ['student', 'staff', 'admin', 'it'];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Shield size={22} className="text-indigo-600" />Roles</h1>
        <p className="text-gray-500 text-sm mt-0.5">The 15 official UMIS user roles</p>
      </div>
      {portals.map((portal) => {
        const portalRoles = roles.filter((r) => r.portal === portal);
        if (portalRoles.length === 0) return null;
        return (
          <div key={portal}>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3 capitalize">{portal} Portal</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {portalRoles.map((r) => (
                <div key={r.id} className="card flex items-start gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${portal === 'admin' ? 'bg-purple-100' : portal === 'student' ? 'bg-blue-100' : portal === 'it' ? 'bg-yellow-100' : 'bg-green-100'}`}>
                    <Shield size={16} className={portal === 'admin' ? 'text-purple-600' : portal === 'student' ? 'text-blue-600' : portal === 'it' ? 'text-yellow-600' : 'text-green-600'} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{r.display_name}</p>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">{r.name}</p>
                    {r.description && <p className="text-xs text-gray-500 mt-1">{r.description}</p>}
                    <span className={`badge mt-2 ${portalColor[r.portal] || 'badge-gray'}`}>{r.portal}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
