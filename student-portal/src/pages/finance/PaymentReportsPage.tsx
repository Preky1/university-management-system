import { useQuery } from '@tanstack/react-query';
import { Receipt } from 'lucide-react';
import api from '../../services/api';

interface Payment {
  id: string; payment_reference: string; invoice_number: string;
  fee_name: string; amount: string; payment_method: string;
  payment_date: string; status: string;
}

const statusBadge: Record<string, string> = {
  pending: 'badge-yellow', verified: 'badge-green', failed: 'badge-red', reversed: 'badge-gray',
};

export default function PaymentReportsPage() {
  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ['my-payments'],
    queryFn: () => api.get('/finance/payments').then((r) => r.data.data),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  const totalPaid = payments.filter((p) => p.status === 'verified').reduce((s, p) => s + parseFloat(p.amount), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Receipt size={22} className="text-blue-600" /> Payment Reports
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Your payment history and receipts</p>
      </div>

      <div className="stat-card">
        <p className="text-xs text-gray-500 uppercase tracking-wide">Total Verified Payments</p>
        <p className="text-2xl font-bold text-green-600 mt-1">{totalPaid.toLocaleString()}</p>
      </div>

      {payments.length === 0 ? (
        <div className="card text-center py-12">
          <Receipt size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No payment records</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Reference', 'Invoice', 'Fee Type', 'Amount', 'Method', 'Date', 'Status'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{p.payment_reference}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{p.invoice_number}</td>
                  <td className="px-4 py-3">{p.fee_name}</td>
                  <td className="px-4 py-3 font-medium">{parseFloat(p.amount).toLocaleString()}</td>
                  <td className="px-4 py-3 capitalize text-gray-500">{p.payment_method.replace('_', ' ')}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(p.payment_date).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${statusBadge[p.status] || 'badge-gray'}`}>{p.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
