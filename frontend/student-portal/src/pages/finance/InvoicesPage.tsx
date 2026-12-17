import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import api from '../../services/api';

interface Invoice {
  id: string; invoice_number: string; fee_category_name: string;
  academic_year_name: string; amount: string; amount_paid: string;
  balance: string; status: string; due_date: string; created_at: string;
}

const statusColors: Record<string, string> = {
  pending: 'badge-yellow', partial: 'badge-blue', paid: 'badge-green',
  overdue: 'badge-red', cancelled: 'badge-gray',
};

export default function InvoicesPage() {
  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ['my-invoices'],
    queryFn: () => api.get('/finance/invoices').then((r) => r.data.data),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="announce-banner">
        <h1 className="text-xl font-bold text-white">Invoices</h1>
        <p className="text-blue-100 text-sm mt-0.5">View your pending, paid and overdue invoices</p>
      </div>

      <div className="section-card overflow-x-auto p-0">
        {invoices.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No invoices found</div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Fee Type</th>
                <th>Academic Year</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Paid</th>
                <th className="text-right">Balance</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="font-mono text-xs text-blue-400">{inv.invoice_number}</td>
                  <td className="text-gray-200">{inv.fee_category_name}</td>
                  <td className="text-gray-400 text-xs">{inv.academic_year_name}</td>
                  <td className="text-right font-medium text-gray-200">{parseFloat(inv.amount).toLocaleString()}</td>
                  <td className="text-right text-green-400">{parseFloat(inv.amount_paid).toLocaleString()}</td>
                  <td className="text-right font-bold" style={{ color: parseFloat(inv.balance) > 0 ? '#f59e0b' : '#22c55e' }}>
                    {parseFloat(inv.balance).toLocaleString()}
                  </td>
                  <td><span className={statusColors[inv.status] || 'badge-gray'}>{inv.status}</span></td>
                  <td>
                    <button className="text-blue-400 hover:text-blue-300 p-1" title="Download">
                      <Download size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
