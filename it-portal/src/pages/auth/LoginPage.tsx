import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Terminal, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { authStore } from '../../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Enter your username and password');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { ...form, portal: 'it' });
      authStore.setAuth(data.data.user, data.data.token);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Access denied';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: '#0f172a' }}
    >
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-cyan-500/10 rounded-2xl border border-cyan-500/30 mb-4">
            <Terminal size={28} className="text-cyan-400" />
          </div>
          <h1 className="text-xl font-bold text-white">IT Control Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Authorized IT personnel only</p>
        </div>

        {/* Form */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                Username
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="itsupport"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                autoFocus
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                Password
              </label>
              <input
                type="password"
                className="input-field"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-2.5"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Terminal size={16} />}
              {loading ? 'Authenticating...' : 'Access System'}
            </button>
          </form>
        </div>

        <p className="text-center text-gray-700 text-xs mt-6">
          © {new Date().getFullYear()} UMIS — Restricted Access
        </p>
      </div>
    </div>
  );
}
