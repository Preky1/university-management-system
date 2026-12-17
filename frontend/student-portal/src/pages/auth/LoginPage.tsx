import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Eye, EyeOff, Loader2, X, CheckCircle,
  FileText, Search,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { authStore } from '../../store/authStore';

const statusColor: Record<string, string> = {
  pending:      'bg-yellow-100 text-yellow-800',
  under_review: 'bg-blue-100 text-blue-800',
  accepted:     'bg-green-100 text-green-800',
  rejected:     'bg-red-100 text-red-800',
  waitlisted:   'bg-purple-100 text-purple-800',
};

export default function LoginPage() {
  const navigate = useNavigate();

  // ── Login ─────────────────────────────────────────────
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // ── Status checker ────────────────────────────────────
  const [statusNum, setStatusNum] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusResult, setStatusResult] = useState<Record<string, string> | null>(null);

  // ── Forgot password ───────────────────────────────────
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<'form' | 'success'>('form');
  const [forgotForm, setForgotForm] = useState({ username: '', email: '', full_name: '', reason: '' });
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
        username: form.username, password: form.password, portal: 'student',
      });
      authStore.setAuth(data.data.user, data.data.token);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Login failed'
      );
    } finally { setLoading(false); }
  };

  const handleStatusCheck = async () => {
    if (!statusNum.trim()) { toast.error('Enter your application number'); return; }
    setStatusLoading(true);
    setStatusResult(null);
    try {
      const { data } = await api.get(`/admissions/status/${statusNum.trim()}`);
      setStatusResult(data.data);
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Application not found'
      );
    } finally { setStatusLoading(false); }
  };

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!forgotForm.username || !forgotForm.email) { toast.error('Required fields missing'); return; }
    setForgotLoading(true);
    try {
      await api.post('/auth/forgot-password', { ...forgotForm, portal: 'student' });
      setForgotStep('success');
    } catch { toast.error('Failed to submit'); }
    finally { setForgotLoading(false); }
  };

  const closeForgot = () => {
    setShowForgot(false);
    setForgotStep('form');
    setForgotForm({ username: '', email: '', full_name: '', reason: '' });
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #152b47 0%, #1d4ed8 100%)' }}>

      {/* ═══ LEFT PANEL ═══ */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-center p-10"
           style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-white/15 rounded-2xl mb-4">
            <GraduationCap size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white leading-tight">
            University Management<br />Information System
          </h1>
          <p className="text-blue-200 text-sm mt-2">
            Your gateway to academic excellence and university services.
          </p>
        </div>

        {/* New Applicants */}
        <div className="rounded-2xl p-5 mb-4" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <div className="flex items-center gap-2 mb-2">
            <FileText size={18} className="text-yellow-300" />
            <span className="text-white font-semibold text-sm">New Applicants</span>
          </div>
          <p className="text-blue-200 text-xs mb-4">
            Start your journey by submitting your admission application.
          </p>
          <button
            onClick={() => navigate('/apply')}
            className="w-full py-2.5 rounded-xl font-bold text-sm text-white transition-all hover:opacity-90"
            style={{ background: 'linear-gradient(90deg,#f59e0b,#f97316)' }}
          >
            Start New Application
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 my-2">
          <div className="flex-1 h-px bg-white/20" />
          <span className="text-white/40 text-xs">or</span>
          <div className="flex-1 h-px bg-white/20" />
        </div>

        {/* Check Status */}
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <div className="flex items-center gap-2 mb-2">
            <Search size={18} className="text-cyan-300" />
            <span className="text-white font-semibold text-sm">Check Application Status</span>
          </div>
          <p className="text-blue-200 text-xs mb-3">
            Already applied? Track your application progress here.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Enter Application No."
              className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white text-xs placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-cyan-400"
              value={statusNum}
              onChange={(e) => setStatusNum(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStatusCheck()}
            />
            <button
              onClick={handleStatusCheck}
              disabled={statusLoading}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
            >
              {statusLoading ? <Loader2 size={12} className="animate-spin" /> : <Search size={12} />}
              Check
            </button>
          </div>

          {statusResult && (
            <div className="mt-3 bg-white/10 rounded-xl p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/60">Application No.</span>
                <span className="text-xs font-mono text-white">{statusResult.application_number}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/60">Applicant</span>
                <span className="text-xs text-white">{statusResult.first_name} {statusResult.last_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/60">Programme</span>
                <span className="text-xs text-white truncate max-w-[130px]">{statusResult.programme}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/60">Status</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${statusColor[statusResult.status] || 'bg-gray-100 text-gray-700'}`}>
                  {statusResult.status?.replace('_', ' ')}
                </span>
              </div>
              {statusResult.status_message && (
                <p className="text-xs text-blue-200 pt-1 border-t border-white/10">
                  {statusResult.status_message}
                </p>
              )}
            </div>
          )}
        </div>

        <p className="text-white/30 text-xs mt-6 text-center">
          © {new Date().getFullYear()} University Management Information System
        </p>
      </div>

      {/* ═══ RIGHT PANEL — Login ═══ */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="text-center mb-6 lg:hidden">
            <GraduationCap size={36} className="text-white mx-auto mb-2" />
            <h1 className="text-xl font-bold text-white">Student Portal</h1>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Login</h2>
            <p className="text-sm text-gray-500 mb-6">
              Use your registration number and password
            </p>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Username</label>
                <input
                  type="text"
                  placeholder="Enter your username"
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
                  <button type="button" onClick={() => setShowForgot(true)}
                    className="text-xs text-primary-700 hover:text-primary-900 hover:underline font-medium">
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="Enter your password"
                    className="input-field pr-10"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full py-3 mt-2">
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Mobile applicant shortcuts */}
            <div className="mt-5 pt-5 border-t border-gray-100 lg:hidden space-y-2">
              <button onClick={() => navigate('/apply')}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white"
                style={{ background: 'linear-gradient(90deg,#f59e0b,#f97316)' }}>
                New Application
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ Forgot Password Modal ═══ */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Forgot Password</h2>
                <p className="text-xs text-gray-500 mt-0.5">IT Support will process your request</p>
              </div>
              <button onClick={closeForgot} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            {forgotStep === 'form' ? (
              <form onSubmit={handleForgotSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Registration Number *
                  </label>
                  <input type="text" className="input-field" placeholder="e.g. 28067/2024"
                    value={forgotForm.username}
                    onChange={(e) => setForgotForm({ ...forgotForm, username: e.target.value })}
                    autoFocus />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email Address *
                  </label>
                  <input type="email" className="input-field" placeholder="your.email@university.edu"
                    value={forgotForm.email}
                    onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input type="text" className="input-field" placeholder="Your full name"
                    value={forgotForm.full_name}
                    onChange={(e) => setForgotForm({ ...forgotForm, full_name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Reason</label>
                  <textarea rows={2} className="input-field"
                    placeholder="Why do you need a password reset?"
                    value={forgotForm.reason}
                    onChange={(e) => setForgotForm({ ...forgotForm, reason: e.target.value })} />
                </div>
                <div className="bg-blue-50 rounded-xl p-3">
                  <p className="text-xs text-blue-700">
                    IT Support will verify your identity and provide a temporary password within 1–2 working days.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={closeForgot} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit"
                    disabled={forgotLoading || !forgotForm.username || !forgotForm.email}
                    className="btn-primary flex-1">
                    {forgotLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                    Submit
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-8 text-center">
                <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 mb-2">Request Submitted</h3>
                <p className="text-sm text-gray-500 mb-6">
                  IT Support will process your request within 1–2 working days.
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
