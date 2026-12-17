import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Invoice {
  id: string; invoice_number: string; fee_category_name: string;
  balance: string; amount: string; status: string;
}

const PAYMENT_METHODS = [
  { value: 'bank',         label: 'Bank Transfer' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'online',       label: 'Online Payment' },
  { value: 'cash',         label: 'Cash' },
];

export default function PayFeesPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    invoice_id: '',
    amount: '',
    payment_method: 'bank',
    payment_channel: '',
    transaction_id: '',
    payment_date: new Date().toISOString().split('T')[0],
  });
  const [submitted, setSubmitted] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  const { data: invoices = [] } = useQuery<Invoice[]>({
    queryKey: ['pending-invoices'],
    queryFn: () => api.get('/finance/invoices').then((r) =>
      r.data.data.filter((i: Invoice) => i.status !== 'paid' && i.status !== 'cancelled')
    ),
  });

  const selectedInvoice = invoices.find((i) => i.id === form.invoice_id);

  const pay = useMutation({
    mutationFn: () => api.post('/finance/payments', form),
    onSuccess: (res) => {
      setRefNumber(res.data.data?.payment_reference || '');
      setSubmitted(true);
      toast.success('Payment recorded — pending verification');
      qc.invalidateQueries({ queryKey: ['my-invoices'] });
      qc.invalidateQueries({ queryKey: ['pending-invoices'] });
    },
    onError: (err: unknown) => {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Payment failed'
      );
    },
  });

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="announce-banner">
          <h1 className="text-xl font-bold text-white">Payment Submitted</h1>
        </div>
        <div className="section-card text-center py-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Payment Recorded Successfully</h3>
          <p className="text-gray-500 text-sm mb-4">
            Your payment has been recorded and is awaiting verification by the Finance office.
          </p>
          {refNumber && (
            <div className="bg-blue-50 rounded-xl p-4 mb-6 max-w-xs mx-auto">
              <p className="text-xs text-gray-500 mb-1">Payment Reference</p>
              <p className="font-mono font-bold text-primary-700 text-lg">{refNumber}</p>
              <p className="text-xs text-gray-400 mt-1">Save this for your records</p>
            </div>
          )}
          <div className="flex gap-3 max-w-xs mx-auto">
            <button onClick={() => { setSubmitted(false); setForm({ ...form, invoice_id: '', amount: '', transaction_id: '' }); }}
              className="btn-secondary flex-1">New Payment</button>
            <button onClick={() => window.location.href = '/payment-reports'} className="btn-primary flex-1">
              View History
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Banner */}
      <div className="announce-banner">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <CreditCard size={22} /> Pay Fees
        </h1>
        <p className="text-blue-100 text-sm mt-0.5">
          Record a payment against your invoice
        </p>
      </div>

      {/* Outstanding invoices summary */}
      {invoices.length > 0 && (
        <div className="section-card">
          <h3 className="section-header"><AlertCircle size={18} /> Outstanding Invoices</h3>
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Fee Type</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Balance</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}
                      className={`cursor-pointer transition-colors ${form.invoice_id === inv.id ? 'bg-primary-50' : ''}`}
                      onClick={() => setForm({ ...form, invoice_id: inv.id, amount: inv.balance })}>
                    <td className="font-mono text-xs text-primary-700">{inv.invoice_number}</td>
                    <td>{inv.fee_category_name}</td>
                    <td className="text-right font-medium">{parseFloat(inv.amount).toLocaleString()}</td>
                    <td className="text-right font-bold text-yellow-600">{parseFloat(inv.balance).toLocaleString()}</td>
                    <td><span className="badge badge-yellow capitalize">{inv.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-400 mt-2">Click on an invoice to select it for payment</p>
        </div>
      )}

      {/* Payment form */}
      <div className="section-card space-y-4">
        <h3 className="section-header"><CreditCard size={18} /> Payment Details</h3>

        {selectedInvoice && (
          <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-primary-600 font-medium">Selected Invoice</p>
              <p className="text-sm font-bold text-primary-800">{selectedInvoice.invoice_number}</p>
              <p className="text-xs text-primary-600">{selectedInvoice.fee_category_name}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Balance Due</p>
              <p className="text-xl font-bold text-primary-700">{parseFloat(selectedInvoice.balance).toLocaleString()}</p>
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Invoice *</label>
          <select className="input-field" value={form.invoice_id}
            onChange={(e) => {
              const inv = invoices.find((i) => i.id === e.target.value);
              setForm({ ...form, invoice_id: e.target.value, amount: inv?.balance || '' });
            }}>
            <option value="">— Choose invoice —</option>
            {invoices.map((i) => (
              <option key={i.id} value={i.id}>
                {i.invoice_number} — {i.fee_category_name} (Balance: {parseFloat(i.balance).toLocaleString()})
              </option>
            ))}
          </select>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount Paying *</label>
            <input type="number" className="input-field" placeholder="0.00"
              value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Date *</label>
            <input type="date" className="input-field"
              value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Method *</label>
            <select className="input-field" value={form.payment_method}
              onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
              {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Channel</label>
            <input type="text" className="input-field" placeholder="e.g. MTN Mobile Money, Stanbic Bank"
              value={form.payment_channel} onChange={(e) => setForm({ ...form, payment_channel: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Transaction ID / Reference</label>
          <input type="text" className="input-field" placeholder="e.g. TXN123456 or bank slip number"
            value={form.transaction_id} onChange={(e) => setForm({ ...form, transaction_id: e.target.value })} />
        </div>

        <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-4">
          <p className="text-xs text-yellow-800 leading-relaxed">
            <strong>Note:</strong> Your payment will be verified by the Finance office.
            You will receive a confirmed receipt once your payment is verified.
          </p>
        </div>

        <button
          onClick={() => pay.mutate()}
          disabled={!form.invoice_id || !form.amount || !form.payment_date || pay.isPending}
          className="btn-primary w-full py-3"
        >
          {pay.isPending ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
          {pay.isPending ? 'Processing...' : 'Submit Payment'}
        </button>
      </div>
    </div>
  );
}
