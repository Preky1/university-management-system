import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Key, CheckCircle, XCircle, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface ResetRequest {
  id: string;
  username: string;
  email: string;
  full_name: string;
  reason: string;
  portal: string;
  status: 'pending' | 'approved' | 'rejected';
  role_display: string;
  created_at: string;
  processed_at?: string;
  it_notes?: string;
  temp_password_hint?: string;
}

const statusColors: Record<string, string> = {
  pending:  'badge-yellow',
  approved: 'badge-green',
  rejected: 'badge-red',
};

const portalColors: Record<string, string> = {
  student: 'text-blue-400',
  staff:   'text-green-400',
  admin:   'text-purple-400',
  it:      'text-yellow-400',
};

export default function PasswordResetsPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('pending');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [acting, setActing] = useState<string | null>(null);

  const { data: requests = [], isLoading } = useQuery<ResetRequest[]>({
    queryKey: ['reset-requests', filter],
    queryFn: () =>
      api
        .get(`/auth/reset-requests${filter ? `?status=${filter}` : ''}`)
        .then((r) => r.data.data),
    refetchInterval: 30000, // auto-refresh every 30s
  });

  const approve = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      api.patch(`/auth/reset-requests/${id}/approve`, {
        temp_password: tempPassword,
        notes,
      }),
    onSuccess: (_, { id }) => {
      toast.success('Password reset approved. User can now login with the temporary password.');
      qc.invalidateQueries({ queryKey: ['reset-requests'] });
      setExpanded(null);
      setTempPassword('');
      setNotes('');
      setActing(null);
    },
    onError: () => { toast.error('Failed to approve'); setActing(null); },
  });

  const reject = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      api.patch(`/auth/reset-requests/${id}/reject`, { notes }),
    onSuccess: () => {
      toast.success('Request rejected.');
      qc.invalidateQueries({ queryKey: ['reset-requests'] });
      setExpanded(null);
      setNotes('');
      setActing(null);
    },
    onError: () => { toast.error('Failed to reject'); setActing(null); },
  });

  const toggleExpand = (id: string) => {
    setExpanded(expanded === id ? null : id);
    setTempPassword('');
    setNotes('');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Key size={20} className="text-cyan-400" /> Password Reset Requests
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Review and process user password reset requests
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {['pending', 'approved', 'rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`card text-center cursor-pointer transition-all ${
              filter === s ? 'ring-2 ring-cyan-400' : ''
            }`}
          >
            <p className={`text-2xl font-bold ${
              s === 'pending' ? 'text-yellow-400' :
              s === 'approved' ? 'text-green-400' : 'text-red-400'
            }`}>
              {requests.filter((r) => r.status === s).length}
            </p>
            <p className="text-xs text-gray-500 capitalize mt-0.5">{s}</p>
          </button>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {['pending', 'approved', 'rejected'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              filter === s
                ? 'bg-cyan-500 text-gray-900'
                : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Request list */}
      {requests.length === 0 ? (
        <div className="card text-center py-12">
          <Key size={40} className="text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500">No {filter} requests</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div key={req.id} className="card">
              {/* Request summary row */}
              <div
                className="flex items-start justify-between cursor-pointer"
                onClick={() => toggleExpand(req.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-cyan-400 flex-shrink-0">
                    {req.username?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white">{req.username}</span>
                      <span className={`text-xs font-medium ${portalColors[req.portal] || 'text-gray-400'} capitalize`}>
                        {req.portal} portal
                      </span>
                      <span className={`badge ${statusColors[req.status] || 'badge-gray'}`}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{req.email}</p>
                    {req.full_name && (
                      <p className="text-xs text-gray-500">{req.full_name} · {req.role_display}</p>
                    )}
                    <p className="text-xs text-gray-600 mt-0.5">
                      Submitted: {new Date(req.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {expanded === req.id ? (
                    <ChevronUp size={16} className="text-gray-500" />
                  ) : (
                    <ChevronDown size={16} className="text-gray-500" />
                  )}
                </div>
              </div>

              {/* Expanded details */}
              {expanded === req.id && (
                <div className="mt-4 pt-4 border-t border-gray-700 space-y-4">
                  {/* Reason */}
                  <div>
                    <p className="text-xs font-medium text-gray-400 mb-1">Reason provided:</p>
                    <p className="text-sm text-gray-200 bg-gray-700/50 rounded-lg px-3 py-2">
                      {req.reason || 'No reason provided'}
                    </p>
                  </div>

                  {/* Already processed */}
                  {req.status !== 'pending' && (
                    <div>
                      <p className="text-xs font-medium text-gray-400 mb-1">IT Notes:</p>
                      <p className="text-sm text-gray-300">{req.it_notes || '—'}</p>
                      {req.temp_password_hint && (
                        <p className="text-xs text-gray-500 mt-1">
                          Password hint: {req.temp_password_hint}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Action area — only for pending */}
                  {req.status === 'pending' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                          Temporary Password <span className="text-red-400">*</span>
                        </label>
                        <input
                          type="text"
                          className="input-field font-mono"
                          placeholder="Set a temporary password for this user (min 6 chars)"
                          value={tempPassword}
                          onChange={(e) => setTempPassword(e.target.value)}
                        />
                        <p className="text-xs text-gray-600 mt-1">
                          Tell the user this password via phone or in person. They should change it after login.
                        </p>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                          Notes to User (optional)
                        </label>
                        <textarea
                          rows={2}
                          className="input-field"
                          placeholder="e.g. Please change your password immediately after logging in..."
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                        />
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => {
                            if (!tempPassword || tempPassword.length < 6) {
                              toast.error('Enter a temporary password (min 6 chars)');
                              return;
                            }
                            setActing(req.id);
                            approve.mutate({ id: req.id });
                          }}
                          disabled={approve.isPending || !tempPassword}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                        >
                          {approve.isPending && acting === req.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <CheckCircle size={14} />
                          )}
                          Approve & Set Password
                        </button>

                        <button
                          onClick={() => {
                            setActing(req.id);
                            reject.mutate({ id: req.id });
                          }}
                          disabled={reject.isPending}
                          className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-900/50 hover:bg-red-900 text-red-400 text-sm font-medium rounded-lg border border-red-800 transition-colors disabled:opacity-50"
                        >
                          {reject.isPending && acting === req.id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <XCircle size={14} />
                          )}
                          Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
