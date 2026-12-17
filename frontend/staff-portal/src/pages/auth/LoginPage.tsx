import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Eye, EyeOff, Loader2, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { authStore } from '../../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<'form' | 'success'>('form');
  const [forgotForm, setForgotForm] = useState({ username: '', email: '', full_name: '', reason: '' });
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { ...form, portal: 'staff' });
      authStore.setAuth(data.data.user, data.data.token);
      toast.success('Welcome!');
      navigate('/dashboard');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!forgotForm.username || !forgotForm.email) {
      toast.error('Staff ID/email and email are required');
      return;
    }
    setForgotLoading(true);
    try {
      await api.post('/auth/forgot-password', { ...forgotForm, portal: 'staff' });
      setForgotStep('success');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to submit'
      );
    } finally {
      setForgotLoading(false);
    }
  };

  const closeForgot = () => {
    setShowForgot(false);
    setForgotStep('form');
    setForgotForm({ username: '', email: '', full_name: '', reason: '' });
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #1a3350 0%, #0d6e6e 100%)' }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-4">
            <Briefcase size={36} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Staff Portal</h1>
          <p className="text-teal-200 text-sm mt-1">University Management Information System</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Staff Sign in</h2>
          <p className="text-sm text-gray-500 mb-6">Use your staff ID or email</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Staff ID / Email
              </label>
              <input
                type="text"
                placeholder="e.g. lecturer01"
                className="input-field"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                autoFocus
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-xs text-teal-600 hover:text-teal-800 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Your password"
                  className="input-field pr-10"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-teal-200 text-xs mt-6">
          © {new Date().getFullYear()} University Management Information System
        </p>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Forgot Password</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  IT Support will verify your identity and reset your password
                </p>
              </div>
              <button onClick={closeForgot} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            {forgotStep === 'form' ? (
              <form onSubmit={handleForgotSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Staff ID / Username <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Your staff ID"
                    value={forgotForm.username}
                    onChange={(e) => setForgotForm({ ...forgotForm, username: e.target.value })}
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    className="input-field"
                    placeholder="your.email@university.edu"
                    value={forgotForm.email}
                    onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Your full name"
                    value={forgotForm.full_name}
                    onChange={(e) => setForgotForm({ ...forgotForm, full_name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Reason</label>
                  <textarea
                    rows={3}
                    className="input-field"
                    placeholder="Briefly describe why you need a password reset..."
                    value={forgotForm.reason}
                    onChange={(e) => setForgotForm({ ...forgotForm, reason: e.target.value })}
                  />
                </div>

                <div className="bg-teal-50 rounded-lg p-3">
                  <p className="text-xs text-teal-700">
                    IT Support will verify your details and provide a temporary password within 1–2 working days.
                  </p>
                </div>

                <div className="flex gap-3">
                  <button type="button" onClick={closeForgot} className="btn-secondary flex-1">Cancel</button>
                  <button
                    type="submit"
                    disabled={forgotLoading || !forgotForm.username || !forgotForm.email}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {forgotLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                    Submit Request
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                  <CheckCircle size={32} className="text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Request Submitted</h3>
                <p className="text-sm text-gray-500 mb-6">
                  IT Support will verify your identity and provide a temporary password within 1–2 working days.
                </p>
                <button onClick={closeForgot} className="btn-primary w-full">Back to Login</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
