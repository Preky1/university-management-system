import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { authStore } from '../../App';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { ...form, portal: 'it' });
      authStore.setAuth(data.data.user, data.data.token);
      navigate('/dashboard');
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Access denied');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#0f172a' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-cyan-500/10 rounded-2xl border border-cyan-500/30 mb-4">
            <Terminal size={28} className="text-cyan-400" />
          </div>
          <h1 className="text-xl font-bold text-white">IT Control Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Authorized IT personnel only</p>
        </div>
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Username</label>
              <input type="text" className="input-field" placeholder="it_username"
                value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} autoFocus />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Password</label>
              <input type="password" className="input-field" placeholder="••••••••"
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-2.5">
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Terminal size={16} />}
              {loading ? 'Authenticating...' : 'Access System'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
