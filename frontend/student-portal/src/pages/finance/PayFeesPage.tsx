import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Invoice { id: string; invoice_number: string; fee_category_name: string; balance: string; }

export default function PayFeesPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    invoice_id: '', amount: '', payment_method: 'bank',
    payment_channel: '', transaction_id: '', payment_date: new Date().toISOString().split('T')[0],
  });

  const { data: invoices = [] } = useQuery<Invoice[]>({
    queryKey: ['pending-invoices'],
    queryFn: () => api.get('/finance/invoices?status=pending').then((r) => r.data.data),
  });

  const pay = useMutation({
    mutationFn: () => api.post('/finance/payments', form),
    onSuccess: () => {
      toast.success('Payment recorded. Awaiting verification.');
      qc.invalidateQueries({ queryKey: ['my-invoices'] });
      setForm({ ...form, invoice_id: '', amount: '', transaction_id: '' });
    },
    onError: () => toast.error('Payment failed. Try again.'),
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <CreditCard size={22} className="text-blue-600" /> Pay Fees
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Record a payment against your invoice</p>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Invoice</label>
          <select className="input-field" value={form.invoice_id}
            onChange={(e) => setForm({ ...form, invoice_id: e.target.value })}>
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
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Amount</label>
            <input type="number" className="input-field" placeholder="0.00"
              value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Date</label>
            <input type="date" className="input-field"
              value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Method</label>
            <select className="input-field" value={form.payment_method}
              onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
              <option value="bank">Bank Transfer</option>
              <option value="mobile_money">Mobile Money</option>
              <option value="online">Online Payment</option>
              <option value="cash">Cash</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Transaction ID / Reference</label>
            <input type="text" className="input-field" placeholder="e.g. TXN123456"
              value={form.transaction_id} onChange={(e) => setForm({ ...form, transaction_id: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment Channel</label>
          <input type="text" className="input-field" placeholder="e.g. MTN Mobile Money, Stanbic Bank"
            value={form.payment_channel} onChange={(e) => setForm({ ...form, payment_channel: e.target.value })} />
        </div>

        <div className="pt-2">
          <p className="text-xs text-gray-400 mb-3">
            Your payment will be verified by the Finance office. You will receive a receipt once confirmed.
          </p>
          <button
            onClick={() => pay.mutate()}
            disabled={!form.invoice_id || !form.amount || pay.isPending}
            className="btn-primary w-full flex items-center justify-center gap-2 py-3"
          >
            {pay.isPending ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
            {pay.isPending ? 'Processing...' : 'Submit Payment'}
          </button>
        </div>
      </div>
    </div>
  );
}
