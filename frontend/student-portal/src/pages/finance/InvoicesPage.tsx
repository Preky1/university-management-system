import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FileText, Download, Plus, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Invoice {
  id: string; invoice_number: string; fee_category_name: string;
  academic_year_name: string; semester_name: string;
  amount: string; amount_paid: string; balance: string;
  status: string; due_date: string; created_at: string;
}

const statusColors: Record<string, string> = {
  pending: 'badge-yellow', partial: 'badge-blue',
  paid: 'badge-green', overdue: 'badge-red', cancelled: 'badge-gray',
};

export default function InvoicesPage() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ fee_category_id: '', academic_year_id: '' });

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ['my-invoices'],
    queryFn: () => api.get('/finance/invoices').then((r) => r.data.data),
  });

  const totalBalance = invoices.reduce((s, i) => s + parseFloat(i.balance || '0'), 0);
  const totalPaid = invoices.reduce((s, i) => s + parseFloat(i.amount_paid || '0'), 0);
  const pendingCount = invoices.filter((i) => i.status !== 'paid').length;

  const createInvoice = useMutation({
    mutationFn: () => api.post('/finance/invoices', createForm),
    onSuccess: () => {
      toast.success('Invoice created');
      qc.invalidateQueries({ queryKey: ['my-invoices'] });
      setShowCreate(false);
    },
    onError: (err: unknown) => toast.error(
      (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed'
    ),
  });

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Banner */}
      <div className="announce-banner flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileText size={22} /> Invoices
          </h1>
          <p className="text-blue-100 text-sm mt-0.5">View your pending, paid and overdue invoices</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-secondary py-2 px-4">
          <Plus size={15} /> Request Invoice
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="section-card text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Balance Due</p>
          <p className="text-2xl font-bold text-yellow-600">{totalBalance.toLocaleString()}</p>
        </div>
        <div className="section-card text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Paid</p>
          <p className="text-2xl font-bold text-green-600">{totalPaid.toLocaleString()}</p>
        </div>
        <div className="section-card text-center">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Pending Invoices</p>
          <p className="text-2xl font-bold text-primary-700">{pendingCount}</p>
        </div>
      </div>

      {/* Alert if there's outstanding balance */}
      {totalBalance > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
          <AlertCircle size={18} className="text-yellow-600 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-yellow-800">Outstanding Balance</p>
            <p className="text-xs text-yellow-700 mt-0.5">
              You have an outstanding balance of <strong>{totalBalance.toLocaleString()}</strong>.
              Please settle your fees to avoid any academic restrictions.
            </p>
          </div>
        </div>
      )}

      {/* Invoice table */}
      {invoices.length === 0 ? (
        <div className="section-card text-center py-12">
          <FileText size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No invoices found</p>
        </div>
      ) : (
        <div className="section-card overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Fee Type</th>
                <th>Academic Year</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Paid</th>
                <th className="text-right">Balance</th>
                <th>Due Date</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="font-mono text-xs text-primary-700 font-semibold">{inv.invoice_number}</td>
                  <td className="font-medium">{inv.fee_category_name}</td>
                  <td className="text-xs text-gray-500">{inv.academic_year_name}</td>
                  <td className="text-right font-medium">{parseFloat(inv.amount).toLocaleString()}</td>
                  <td className="text-right text-green-600">{parseFloat(inv.amount_paid).toLocaleString()}</td>
                  <td className="text-right font-bold" style={{ color: parseFloat(inv.balance) > 0 ? '#d97706' : '#16a34a' }}>
                    {parseFloat(inv.balance).toLocaleString()}
                  </td>
                  <td className="text-xs text-gray-400">
                    {inv.due_date ? new Date(inv.due_date).toLocaleDateString() : '—'}
                  </td>
                  <td><span className={statusColors[inv.status] || 'badge-gray'}>{inv.status}</span></td>
                  <td>
                    <button className="text-primary-600 hover:text-primary-800 p-1" title="Download">
                      <Download size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Invoice detail cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        {invoices.slice(0, 4).map((inv) => (
          <div key={inv.id} className="section-card">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-xs font-mono text-primary-600">{inv.invoice_number}</p>
                <p className="font-semibold text-gray-900 mt-0.5">{inv.fee_category_name}</p>
                <p className="text-xs text-gray-400">{inv.academic_year_name} · {inv.semester_name || ''}</p>
              </div>
              <span className={statusColors[inv.status] || 'badge-gray'}>{inv.status}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-gray-100">
              <div className="text-center">
                <p className="text-xs text-gray-400">Amount</p>
                <p className="text-sm font-bold text-gray-900">{parseFloat(inv.amount).toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-400">Paid</p>
                <p className="text-sm font-bold text-green-600">{parseFloat(inv.amount_paid).toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-gray-400">Balance</p>
                <p className="text-sm font-bold" style={{ color: parseFloat(inv.balance) > 0 ? '#d97706' : '#16a34a' }}>
                  {parseFloat(inv.balance).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
