import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Eye, EyeOff, Loader2, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { authStore } from '../../store/authStore';

export default function LoginPage() {
  const navigate = useNavigate();

  // Login state
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<'form' | 'success'>('form');
  const [forgotForm, setForgotForm] = useState({
    username: '',
    email: '',
    full_name: '',
    reason: '',
  });
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      toast.error('Enter your registration number and password');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', {
        username: form.username,
        password: form.password,
        portal: 'student',
      });
      authStore.setAuth(data.data.user, data.data.token);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Login failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!forgotForm.username || !forgotForm.email) {
      toast.error('Registration number and email are required');
      return;
    }
    setForgotLoading(true);
    try {
      await api.post('/auth/forgot-password', {
        ...forgotForm,
        portal: 'student',
      });
      setForgotStep('success');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to submit request';
      toast.error(msg);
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
      style={{ background: 'linear-gradient(135deg, #152b47 0%, #1d4ed8 100%)' }}
    >
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/10 rounded-2xl mb-4">
            <GraduationCap size={36} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Student Portal</h1>
          <p className="text-blue-200 text-sm mt-1">University Management Information System</p>
        </div>

        {/* Login card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Sign in</h2>
          <p className="text-sm text-gray-500 mb-6">Use your registration number and password</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Registration Number
              </label>
              <input
                type="text"
                placeholder="e.g. 28067/2024"
                className="input-field"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                autoFocus
                autoComplete="username"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-xs text-blue-600 hover:text-blue-800 hover:underline"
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
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 flex items-center justify-center gap-2 py-3"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-blue-200 text-xs mt-6">
          © {new Date().getFullYear()} University Management Information System
        </p>
      </div>

      {/* ── Forgot Password Modal ── */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Forgot Password</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Your request will be sent to IT Support for processing
                </p>
              </div>
              <button
                onClick={closeForgot}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X size={20} />
              </button>
            </div>

            {forgotStep === 'form' ? (
              <>
                <form onSubmit={handleForgotSubmit} className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Registration Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="e.g. 28067/2024"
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
                    <p className="text-xs text-gray-400 mt-1">
                      Must match the email on your university account
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Your full name"
                      value={forgotForm.full_name}
                      onChange={(e) => setForgotForm({ ...forgotForm, full_name: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Reason for Reset
                    </label>
                    <textarea
                      rows={3}
                      className="input-field"
                      placeholder="e.g. I forgot my password, I cannot log in since last semester..."
                      value={forgotForm.reason}
                      onChange={(e) => setForgotForm({ ...forgotForm, reason: e.target.value })}
                    />
                  </div>

                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-blue-700">
                      <strong>What happens next:</strong> IT Support will review your request,
                      verify your identity, and send you a temporary password. This usually
                      takes 1–2 working days.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={closeForgot}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading || !forgotForm.username || !forgotForm.email}
                      className="btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                      {forgotLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                      {forgotLoading ? 'Submitting...' : 'Submit Request'}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* Success screen */
              <div className="p-8 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                  <CheckCircle size={32} className="text-green-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Request Submitted</h3>
                <p className="text-sm text-gray-600 mb-2">
                  Your password reset request has been sent to IT Support.
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  IT Support will verify your details and provide you with a
                  temporary password within 1–2 working days.
                </p>
                <div className="bg-gray-50 rounded-lg p-3 mb-6 text-left">
                  <p className="text-xs text-gray-500 font-medium mb-1">Request details:</p>
                  <p className="text-xs text-gray-700">Username: <strong>{forgotForm.username}</strong></p>
                  <p className="text-xs text-gray-700">Email: <strong>{forgotForm.email}</strong></p>
                </div>
                <button onClick={closeForgot} className="btn-primary w-full">
                  Back to Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
