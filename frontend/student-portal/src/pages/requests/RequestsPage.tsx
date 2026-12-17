import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Request {
  id: string; reference_number: string; request_type: string;
  subject: string; status: string; created_at: string; response?: string;
}

const statusColors: Record<string, string> = {
  pending: 'badge-yellow', under_review: 'badge-blue', approved: 'badge-green',
  rejected: 'badge-red', returned: 'badge-yellow', completed: 'badge-green',
};

const REQUEST_TYPES = [
  { value: 'course_enrollment', label: 'Course Enrollment' },
  { value: 'course_transfer', label: 'Course Transfer' },
  { value: 'transcript', label: 'Transcript Request' },
  { value: 'fee_statement', label: 'Fee Statement' },
  { value: 'payment_verification', label: 'Payment Verification' },
  { value: 'results_inquiry', label: 'Results Inquiry' },
  { value: 'marks_correction', label: 'Marks Correction' },
  { value: 'id_replacement', label: 'ID Card Replacement' },
  { value: 'registration_assistance', label: 'Registration Assistance' },
  { value: 'deferment', label: 'Deferment' },
  { value: 'accommodation', label: 'Accommodation' },
  { value: 'other', label: 'Other' },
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
      toast.success('Request submitted');
      qc.invalidateQueries({ queryKey: ['my-requests'] });
      setShowForm(false);
      setForm({ request_type: '', subject: '', description: '' });
    },
    onError: () => toast.error('Failed to submit'),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="announce-banner flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Requests</h1>
          <p className="text-blue-100 text-sm mt-0.5">Submit and track your service requests</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-orange py-2.5 px-5">
          <Plus size={15} /> New Request
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="section-card text-center py-12">
          <p className="text-gray-500 mb-4">No requests yet</p>
          <button onClick={() => setShowForm(true)} className="btn-primary mx-auto">Submit a request</button>
        </div>
      ) : (
        <div className="section-card overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono text-xs text-blue-400">{r.reference_number}</td>
                  <td className="text-gray-200 max-w-[180px] truncate">{r.subject}</td>
                  <td className="text-xs text-gray-400 capitalize">{r.request_type.replace(/_/g, ' ')}</td>
                  <td className="text-xs text-gray-500">{new Date(r.created_at).toLocaleDateString()}</td>
                  <td><span className={statusColors[r.status] || 'badge-gray'}>{r.status.replace(/_/g, ' ')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="rounded-2xl shadow-2xl w-full max-w-lg" style={{ background: '#1e2535', border: '1px solid #2d3748' }}>
            <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: '#2d3748' }}>
              <h2 className="font-bold text-white">New Request</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase">Request Type</label>
                <select className="input-field" value={form.request_type} onChange={(e) => setForm({ ...form, request_type: e.target.value })}>
                  <option value="">— Select type —</option>
                  {REQUEST_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase">Subject</label>
                <input type="text" className="input-field" placeholder="Brief subject of your request"
                  value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase">Description</label>
                <textarea rows={4} className="input-field" placeholder="Describe your request in detail..."
                  value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
            </div>
            <div className="px-5 pb-5 flex gap-3">
              <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => submit.mutate()} disabled={!form.request_type || !form.subject || submit.isPending}
                className="btn-primary flex-1">
                {submit.isPending ? <Loader2 size={14} className="animate-spin" /> : null}
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
