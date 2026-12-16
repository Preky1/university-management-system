import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Plus, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Request {
  id: string; reference_number: string; request_type: string;
  subject: string; status: string; created_at: string; response?: string;
}

const statusBadge: Record<string, string> = {
  pending: 'badge-yellow', under_review: 'badge-blue', approved: 'badge-green',
  rejected: 'badge-red', returned: 'badge-yellow', completed: 'badge-green',
};

const REQUEST_TYPES = [
  { value: 'course_enrollment',      label: 'Course Enrollment' },
  { value: 'course_transfer',        label: 'Course Transfer' },
  { value: 'transcript',             label: 'Transcript Request' },
  { value: 'fee_statement',          label: 'Fee Statement' },
  { value: 'payment_verification',   label: 'Payment Verification' },
  { value: 'results_inquiry',        label: 'Results Inquiry' },
  { value: 'marks_correction',       label: 'Marks Correction' },
  { value: 'id_replacement',         label: 'ID Card Replacement' },
  { value: 'registration_assistance',label: 'Registration Assistance' },
  { value: 'deferment',              label: 'Deferment' },
  { value: 'accommodation',          label: 'Accommodation' },
  { value: 'other',                  label: 'Other' },
];

export default function RequestsPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ request_type: '', subject: '', description: '' });
  const qc = useQueryClient();

  const { data: requests = [], isLoading } = useQuery<Request[]>({
    queryKey: ['my-requests'],
    queryFn: () => api.get('/requests').then((r) => r.data.data),
  });

  const submit = useMutation({
    mutationFn: () => api.post('/requests', form),
    onSuccess: () => {
      toast.success('Request submitted successfully');
      qc.invalidateQueries({ queryKey: ['my-requests'] });
      setShowForm(false);
      setForm({ request_type: '', subject: '', description: '' });
    },
    onError: () => toast.error('Failed to submit request'),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare size={22} className="text-blue-600" /> Requests
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Submit and track your service requests</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Request
        </button>
      </div>

      {/* Request list */}
      {requests.length === 0 ? (
        <div className="card text-center py-12">
          <MessageSquare size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No requests yet</p>
          <button onClick={() => setShowForm(true)} className="btn-primary mt-4">Submit a request</button>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-mono text-gray-400">{r.reference_number}</span>
                  <h3 className="font-semibold text-gray-900 mt-0.5">{r.subject}</h3>
                  <p className="text-xs text-gray-400 capitalize mt-0.5">{r.request_type.replace(/_/g, ' ')}</p>
                </div>
                <div className="text-right">
                  <span className={`badge ${statusBadge[r.status] || 'badge-gray'}`}>{r.status.replace(/_/g, ' ')}</span>
                  <p className="text-xs text-gray-400 mt-1">{new Date(r.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              {r.response && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs font-medium text-gray-500 mb-1">Response</p>
                  <p className="text-sm text-gray-600">{r.response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New request modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-bold text-gray-900">New Request</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Request Type</label>
                <select className="input-field" value={form.request_type}
                  onChange={(e) => setForm({ ...form, request_type: e.target.value })}>
                  <option value="">— Select type —</option>
                  {REQUEST_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                <input type="text" className="input-field" placeholder="Brief subject of your request"
                  value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                <textarea rows={4} className="input-field" placeholder="Describe your request in detail..."
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => submit.mutate()}
                disabled={!form.request_type || !form.subject || submit.isPending}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                {submit.isPending ? <Loader2 size={16} className="animate-spin" /> : null}
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
