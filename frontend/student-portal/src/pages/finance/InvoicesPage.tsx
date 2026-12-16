import { useQuery } from '@tanstack/react-query';
import { FileText, Download } from 'lucide-react';

import api from '../../services/api';

interface Invoice {
  id: string; invoice_number: string; fee_category_name: string;
  academic_year_name: string; semester_name: string;
  amount: string; amount_paid: string; balance: string; status: string;
  due_date: string; created_at: string;
}

const statusBadge: Record<string, string> = {
  pending: 'badge-yellow', partial: 'badge-blue', paid: 'badge-green',
  overdue: 'badge-red', cancelled: 'badge-gray',
};

export default function InvoicesPage() {
  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ['my-invoices'],
    queryFn: () => api.get('/finance/invoices').then((r) => r.data.data),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <FileText size={22} className="text-blue-600" /> Invoices
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">View your pending, paid and overdue invoices</p>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="card text-center py-12">
          <FileText size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No invoices found</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Invoice #', 'Fee Type', 'Academic Year', 'Amount', 'Paid', 'Balance', 'Status', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700">{inv.invoice_number}</td>
                  <td className="px-4 py-3 text-gray-900">{inv.fee_category_name}</td>
                  <td className="px-4 py-3 text-gray-500">{inv.academic_year_name}</td>
                  <td className="px-4 py-3 font-medium">{parseFloat(inv.amount).toLocaleString()}</td>
                  <td className="px-4 py-3 text-green-600">{parseFloat(inv.amount_paid).toLocaleString()}</td>
                  <td className="px-4 py-3 font-semibold text-red-600">{parseFloat(inv.balance).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${statusBadge[inv.status] || 'badge-gray'}`}>{inv.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button className="text-gray-400 hover:text-blue-600" title="Download">
                      <Download size={15} />
                    </button>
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
