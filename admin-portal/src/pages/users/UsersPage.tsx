import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Plus, ToggleLeft, ToggleRight, Loader2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface User { id: string; username: string; email: string; role: string; role_display: string; portal: string; is_active: boolean; last_login: string; created_at: string; }
interface Role { id: string; name: string; display_name: string; portal: string; }

const portalColor: Record<string, string> = {
  student: 'badge-blue', staff: 'badge-green', admin: 'badge-purple', it: 'badge-yellow',
};

export default function UsersPage() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState('');
  const [portalFilter, setPortalFilter] = useState('');
  const [form, setForm] = useState({ username: '', email: '', password: '', role_id: '' });

  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ['admin-users'],
    queryFn: () => api.get('/users').then((r) => r.data.data),
  });

  const { data: roles = [] } = useQuery<Role[]>({
    queryKey: ['roles'],
    queryFn: () => api.get('/users/roles').then((r) => r.data.data),
  });

  const createUser = useMutation({
    mutationFn: () => api.post('/users', form),
    onSuccess: () => { toast.success('User created'); qc.invalidateQueries({ queryKey: ['admin-users'] }); setShowCreate(false); setForm({ username: '', email: '', password: '', role_id: '' }); },
    onError: (err: unknown) => toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed'),
  });

  const toggleActive = useMutation({
    mutationFn: (id: string) => api.patch(`/users/${id}/toggle-active`, {}),
    onSuccess: () => { toast.success('Account updated'); qc.invalidateQueries({ queryKey: ['admin-users'] }); },
  });

  const filtered = users.filter((u) =>
    (!portalFilter || u.portal === portalFilter) &&
    (!search || u.username.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
  );

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Users size={22} className="text-indigo-600" />Users</h1>
          <p className="text-gray-500 text-sm mt-0.5">{users.length} total accounts across all portals</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2"><Plus size={16} />Add User</button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <input type="text" className="input-field max-w-xs" placeholder="Search username or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input-field max-w-xs" value={portalFilter} onChange={(e) => setPortalFilter(e.target.value)}>
          <option value="">All portals</option>
          <option value="student">Student</option>
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
          <option value="it">IT</option>
        </select>
      </div>

      {/* Create user */}
      {showCreate && (
        <div className="card border-2 border-indigo-100 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Create New User</h3>
            <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Username *</label>
              <input className="input-field" placeholder="e.g. 28067/2024 or lecturer01" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input type="email" className="input-field" placeholder="user@umis.edu" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password *</label>
              <input type="password" className="input-field" placeholder="Min 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Role *</label>
              <select className="input-field" value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })}>
                <option value="">— Select role —</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.display_name} ({r.portal})</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button onClick={() => createUser.mutate()} disabled={!form.username || !form.password || !form.role_id || createUser.isPending} className="btn-primary flex items-center gap-2">
              {createUser.isPending ? <Loader2 size={14} className="animate-spin" /> : null} Create User
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>{['Username', 'Email', 'Role', 'Portal', 'Last Login', 'Status', 'Action'].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{u.username}</td>
                <td className="px-4 py-3 text-xs text-gray-500">{u.email || '—'}</td>
                <td className="px-4 py-3 text-xs">{u.role_display}</td>
                <td className="px-4 py-3"><span className={`badge ${portalColor[u.portal] || 'badge-gray'}`}>{u.portal}</span></td>
                <td className="px-4 py-3 text-xs text-gray-400">{u.last_login ? new Date(u.last_login).toLocaleDateString() : 'Never'}</td>
                <td className="px-4 py-3"><span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>{u.is_active ? 'Active' : 'Inactive'}</span></td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleActive.mutate(u.id)} className="text-gray-400 hover:text-indigo-600" title={u.is_active ? 'Deactivate' : 'Activate'}>
                    {u.is_active ? <ToggleRight size={18} className="text-green-500" /> : <ToggleLeft size={18} className="text-gray-400" />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className="text-center py-12 text-gray-400">No users found</div>}
      </div>
    </div>
  );
}
