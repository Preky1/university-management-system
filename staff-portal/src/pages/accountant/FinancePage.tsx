import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DollarSign, CheckCircle, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Payment {
  id: string; payment_reference: string; invoice_number: string;
  registration_number: string; first_name: string; last_name: string;
  fee_name: string; amount: string; payment_method: string;
  payment_date: string; status: string;
}

const statusBadge: Record<string, string> = {
  pending: 'badge-yellow', verified: 'badge-green', failed: 'badge-red',
};

export default function FinancePage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState('pending');

  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ['all-payments', filter],
    queryFn: () => api.get('/finance/payments').then((r) =>
      r.data.data.filter((p: Payment) => !filter || p.status === filter)
    ),
  });

  const verify = useMutation({
    mutationFn: (id: string) => api.patch(`/finance/payments/${id}/verify`, {}),
    onSuccess: () => { toast.success('Payment verified'); qc.invalidateQueries({ queryKey: ['all-payments'] }); },
    onError: () => toast.error('Verification failed'),
  });

  const totalPending = payments.filter((p) => p.status === 'pending').reduce((s, p) => s + parseFloat(p.amount), 0);
  const totalVerified = payments.filter((p) => p.status === 'verified').reduce((s, p) => s + parseFloat(p.amount), 0);

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <DollarSign size={22} className="text-blue-600" /> Finance
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Verify payments and manage student accounts</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Pending Verification</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{totalPending.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs text-gray-500 uppercase">Verified Today</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{totalVerified.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex gap-2">
        {['pending', 'verified', 'failed'].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
              filter === s ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-400'
            }`}>{s}</button>
        ))}
      </div>

      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Reference', 'Student', 'Fee Type', 'Amount', 'Method', 'Date', 'Status', 'Action'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {payments.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono text-xs">{p.payment_reference}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900 text-xs">{p.first_name} {p.last_name}</p>
                  <p className="text-xs text-gray-400">{p.registration_number}</p>
                </td>
                <td className="px-4 py-3 text-xs">{p.fee_name}</td>
                <td className="px-4 py-3 font-semibold">{parseFloat(p.amount).toLocaleString()}</td>
                <td className="px-4 py-3 text-xs capitalize text-gray-500">{p.payment_method.replace('_', ' ')}</td>
                <td className="px-4 py-3 text-xs text-gray-500">{new Date(p.payment_date).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <span className={`badge ${statusBadge[p.status] || 'badge-gray'}`}>{p.status}</span>
                </td>
                <td className="px-4 py-3">
                  {p.status === 'pending' && (
                    <button onClick={() => verify.mutate(p.id)} disabled={verify.isPending}
                      className="flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-1 rounded hover:bg-green-100">
                      {verify.isPending ? <Loader2 size={10} className="animate-spin" /> : <CheckCircle size={10} />}
                      Verify
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {payments.length === 0 && (
          <div className="text-center py-12 text-gray-400">No {filter} payments</div>
        )}
      </div>
    </div>
  );
}
