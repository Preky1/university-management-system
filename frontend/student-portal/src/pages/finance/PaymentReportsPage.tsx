import { useQuery } from '@tanstack/react-query';
import { Receipt, Download, TrendingUp, CheckCircle, Clock } from 'lucide-react';
import api from '../../services/api';

interface Payment {
  id: string; payment_reference: string; invoice_number: string;
  fee_name: string; amount: string; payment_method: string;
  payment_channel?: string; transaction_id?: string;
  payment_date: string; status: string;
}

const statusBadge: Record<string, string> = {
  pending: 'badge-yellow', verified: 'badge-green',
  failed: 'badge-red', reversed: 'badge-gray',
};

const methodLabel: Record<string, string> = {
  bank: 'Bank Transfer', mobile_money: 'Mobile Money',
  online: 'Online', cash: 'Cash',
};

export default function PaymentReportsPage() {
  const { data: payments = [], isLoading } = useQuery<Payment[]>({
    queryKey: ['my-payments'],
    queryFn: () => api.get('/finance/payments').then((r) => r.data.data),
  });

  const totalVerified = payments
    .filter((p) => p.status === 'verified')
    .reduce((s, p) => s + parseFloat(p.amount), 0);
  const totalPending = payments
    .filter((p) => p.status === 'pending')
    .reduce((s, p) => s + parseFloat(p.amount), 0);

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Banner */}
      <div className="announce-banner">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Receipt size={22} /> Payment History
        </h1>
        <p className="text-blue-100 text-sm mt-0.5">
          Your complete payment records and receipts
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="section-card flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
            <CheckCircle size={20} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Verified Payments</p>
            <p className="text-xl font-bold text-green-700 mt-0.5">{totalVerified.toLocaleString()}</p>
          </div>
        </div>
        <div className="section-card flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-yellow-100 flex items-center justify-center flex-shrink-0">
            <Clock size={20} className="text-yellow-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Pending Verification</p>
            <p className="text-xl font-bold text-yellow-700 mt-0.5">{totalPending.toLocaleString()}</p>
          </div>
        </div>
        <div className="section-card flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center flex-shrink-0">
            <TrendingUp size={20} className="text-primary-700" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Transactions</p>
            <p className="text-xl font-bold text-primary-700 mt-0.5">{payments.length}</p>
          </div>
        </div>
      </div>

      {/* Payments table */}
      {payments.length === 0 ? (
        <div className="section-card text-center py-12">
          <Receipt size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No payment records found</p>
        </div>
      ) : (
        <div className="section-card overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Invoice</th>
                <th>Fee Type</th>
                <th className="text-right">Amount</th>
                <th>Method</th>
                <th>Transaction ID</th>
                <th>Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="font-mono text-xs text-primary-700">{p.payment_reference}</td>
                  <td className="text-xs text-gray-500">{p.invoice_number}</td>
                  <td className="text-sm">{p.fee_name}</td>
                  <td className="text-right font-bold text-gray-900">{parseFloat(p.amount).toLocaleString()}</td>
                  <td className="text-xs text-gray-500">{methodLabel[p.payment_method] || p.payment_method}</td>
                  <td className="font-mono text-xs text-gray-400">{p.transaction_id || '—'}</td>
                  <td className="text-xs text-gray-400">
                    {new Date(p.payment_date).toLocaleDateString()}
                  </td>
                  <td><span className={statusBadge[p.status] || 'badge-gray'}>{p.status}</span></td>
                  <td>
                    {p.status === 'verified' && (
                      <button className="text-primary-600 hover:text-primary-800" title="Download receipt">
                        <Download size={14} />
                      </button>
                    )}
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
