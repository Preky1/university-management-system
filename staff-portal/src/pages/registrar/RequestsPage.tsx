import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Request {
  id: string; reference_number: string; request_type: string;
  subject: string; status: string; created_at: string;
  registration_number: string; first_name: string; last_name: string; response?: string;
}

const statusBadge: Record<string, string> = {
  pending: 'badge-yellow', under_review: 'badge-blue',
  approved: 'badge-green', rejected: 'badge-red', completed: 'badge-green', returned: 'badge-yellow',
};

export default function RequestsPage() {
  const qc = useQueryClient();
  const [acting, setActing] = useState<string | null>(null);
  const [response, setResponse] = useState('');
  const [filter, setFilter] = useState('pending');

  const { data: requests = [], isLoading } = useQuery<Request[]>({
    queryKey: ['staff-requests', filter],
    queryFn: () => api.get(`/requests?status=${filter}`).then((r) => r.data.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/requests/${id}/status`, { status, response }),
    onSuccess: () => { toast.success('Request updated'); qc.invalidateQueries({ queryKey: ['staff-requests'] }); setActing(null); setResponse(''); },
    onError: () => toast.error('Update failed'),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FileText size={22} className="text-blue-600" /> Student Requests
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Review and respond to student service requests</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['pending', 'under_review', 'approved', 'rejected', 'completed'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              filter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-400'
            }`}>{s.replace('_', ' ')}</button>
        ))}
      </div>

      {requests.length === 0 ? (
        <div className="card text-center py-12">
          <FileText size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No {filter} requests</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-400">{r.reference_number}</span>
                    <span className={`badge ${statusBadge[r.status] || 'badge-gray'}`}>{r.status.replace('_', ' ')}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mt-1">{r.subject}</h3>
                  <p className="text-xs text-gray-500 capitalize mt-0.5">{r.request_type.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    From: {r.first_name} {r.last_name} ({r.registration_number}) · {new Date(r.created_at).toLocaleDateString()}
                  </p>
                </div>
                {r.status === 'pending' && (
                  <button onClick={() => setActing(acting === r.id ? null : r.id)}
                    className="btn-secondary text-xs py-1">
                    Respond
                  </button>
                )}
              </div>

              {acting === r.id && (
                <div className="mt-4 space-y-3 pt-4 border-t border-gray-100">
                  <textarea rows={3} className="input-field"
                    placeholder="Write your response..."
                    value={response} onChange={(e) => setResponse(e.target.value)} />
                  <div className="flex gap-2 flex-wrap">
                    {['under_review', 'approved', 'rejected', 'returned', 'completed'].map((s) => (
                      <button key={s} onClick={() => updateStatus.mutate({ id: r.id, status: s })}
                        disabled={updateStatus.isPending}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg font-medium transition-colors ${
                          s === 'approved' || s === 'completed' ? 'bg-green-600 text-white hover:bg-green-700' :
                          s === 'rejected' ? 'bg-red-100 text-red-700 hover:bg-red-200' :
                          'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {updateStatus.isPending ? <Loader2 size={10} className="animate-spin" /> : null}
                        {s.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {r.response && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500">Response</p>
                  <p className="text-sm text-gray-700 mt-0.5">{r.response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
