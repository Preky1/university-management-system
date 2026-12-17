import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap, Eye, EyeOff, Loader2, X, CheckCircle,
  FileText, Search, ArrowLeft, ArrowRight, Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { authStore } from '../../store/authStore';

type View = 'login' | 'apply' | 'status';

// ── Application form steps ────────────────────────────────
const ADMISSION_LEVELS = ['Certificate', 'Diploma', 'Bachelor', 'Masters', 'PhD'];
const GENDERS = ['Male', 'Female'];
const MARITAL_STATUSES = ['Single', 'Married', 'Divorced', 'Widowed'];
const TIME_STUDIES = ['Day', 'Evening', 'Weekend', 'Online'];
const HOW_KNOWN = ['Social Media', 'Friend/Family', 'Newspaper', 'Radio/TV', 'Website', 'Other'];

export default function LoginPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<View>('login');

  // ── Login ──────────────────────────────────────────────
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  // ── Forgot password ────────────────────────────────────
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<'form' | 'success'>('form');
  const [forgotForm, setForgotForm] = useState({ username: '', email: '', full_name: '', reason: '' });
  const [forgotLoading, setForgotLoading] = useState(false);

  // ── Application form ───────────────────────────────────
  const [appStep, setAppStep] = useState(1); // 1=personal, 2=academic, 3=programme, 4=done
  const [appLoading, setAppLoading] = useState(false);
  const [appResult, setAppResult] = useState<{ application_number: string; status: string } | null>(null);
  const [app, setApp] = useState({
    // Step 1 — Personal
    first_name: '', last_name: '', date_of_birth: '', gender: '',
    nationality: '', marital_status: '', place_of_birth: '',
    email: '', phone: '', emergency_phone: '', disabilities: '',
    id_passport_no: '', father_name: '', mother_name: '',
    country_of_residence: '', residence_place: '',
    // Step 2 — Academic
    institution_name: '', year_of_passing: '', combination: '',
    principal_passes: '', degree_cert_number: '', obtained_country: '',
    // Step 3 — Programme
    admission_level: '', faculty: '', programme: '', department: '',
    time_study: '', how_known: '',
  });

  // ── Status check ───────────────────────────────────────
  const [statusNum, setStatusNum] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusResult, setStatusResult] = useState<Record<string, string> | null>(null);

  // ── Handlers ───────────────────────────────────────────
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

  const closeForgot = () => { setShowForgot(false); setForgotStep('form'); setForgotForm({ username: '', email: '', full_name: '', reason: '' }); };

  const handleAppSubmit = async () => {
    if (!app.first_name || !app.last_name || !app.email || !app.programme || !app.admission_level) {
      toast.error('Please fill in all required fields');
      return;
    }
    setAppLoading(true);
    try {
      const { data } = await api.post('/admissions/apply', app);
      setAppResult(data.data);
      setAppStep(4);
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Submission failed'
      );
    } finally { setAppLoading(false); }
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

  const statusColor: Record<string, string> = {
    pending:      'bg-yellow-100 text-yellow-800',
    under_review: 'bg-blue-100 text-blue-800',
    accepted:     'bg-green-100 text-green-800',
    rejected:     'bg-red-100 text-red-800',
    waitlisted:   'bg-purple-100 text-purple-800',
  };

  // ── Render ─────────────────────────────────────────────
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

        {/* New Applicants card */}
        <div className="rounded-2xl p-5 mb-4" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <div className="flex items-center gap-2 mb-2">
            <FileText size={18} className="text-yellow-300" />
            <span className="text-white font-semibold text-sm">New Applicants</span>
          </div>
          <p className="text-blue-200 text-xs mb-4">
            Start your journey by submitting your admission application.
          </p>
          <button
            onClick={() => { setView('apply'); setAppStep(1); setAppResult(null); }}
            className="w-full py-2.5 rounded-xl font-bold text-sm transition-all"
            style={{ background: 'linear-gradient(90deg,#f59e0b,#f97316)', color: '#fff' }}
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

        {/* Check Status card */}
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
              placeholder="Enter Application No. (e.g. APP-2026-12345)"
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

          {/* Status result */}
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
                <span className="text-xs text-white truncate max-w-[120px]">{statusResult.programme}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/60">Status</span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${statusColor[statusResult.status] || 'bg-gray-100 text-gray-700'}`}>
                  {statusResult.status?.replace('_', ' ')}
                </span>
              </div>
              {statusResult.status_message && (
                <p className="text-xs text-blue-200 pt-1 border-t border-white/10">{statusResult.status_message}</p>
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
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Username
                </label>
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
                    className="text-xs text-blue-600 hover:text-blue-800 hover:underline">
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
                {loading ? <Loader2 size={18} className="animate-spin" /> : null}
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Mobile applicant shortcuts */}
            <div className="mt-6 pt-5 border-t border-gray-100 lg:hidden space-y-2">
              <button onClick={() => { setView('apply'); setAppStep(1); }}
                className="w-full py-2.5 rounded-xl text-sm font-semibold text-white"
                style={{ background: 'linear-gradient(90deg,#f59e0b,#f97316)' }}>
                New Application
              </button>
              <button onClick={() => setView('status')}
                className="w-full py-2 rounded-xl text-sm font-medium text-blue-600 border border-blue-200 hover:bg-blue-50">
                Check Application Status
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ Forgot Password Modal ═══ */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Forgot Password</h2>
                <p className="text-xs text-gray-500 mt-0.5">IT Support will process your request</p>
              </div>
              <button onClick={closeForgot} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            {forgotStep === 'form' ? (
              <form onSubmit={handleForgotSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Registration Number *</label>
                  <input type="text" className="input-field" placeholder="e.g. 28067/2024"
                    value={forgotForm.username} onChange={(e) => setForgotForm({ ...forgotForm, username: e.target.value })} autoFocus />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address *</label>
                  <input type="email" className="input-field" placeholder="your.email@university.edu"
                    value={forgotForm.email} onChange={(e) => setForgotForm({ ...forgotForm, email: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input type="text" className="input-field" placeholder="Your full name"
                    value={forgotForm.full_name} onChange={(e) => setForgotForm({ ...forgotForm, full_name: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Reason</label>
                  <textarea rows={2} className="input-field" placeholder="Why do you need a password reset?"
                    value={forgotForm.reason} onChange={(e) => setForgotForm({ ...forgotForm, reason: e.target.value })} />
                </div>
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-xs text-blue-700">IT Support will verify your identity and send a temporary password within 1–2 working days.</p>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={closeForgot} className="btn-secondary flex-1">Cancel</button>
                  <button type="submit" disabled={forgotLoading || !forgotForm.username || !forgotForm.email}
                    className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {forgotLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                    Submit
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-8 text-center">
                <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
                <h3 className="font-bold text-gray-900 mb-2">Request Submitted</h3>
                <p className="text-sm text-gray-500 mb-6">IT Support will process your request within 1–2 working days.</p>
                <button onClick={closeForgot} className="btn-primary w-full">Back to Login</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ Application Form Modal ═══ */}
      {view === 'apply' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-4 bg-black/70 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-4">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Student Admission Form</h2>
                <div className="flex items-center gap-2 mt-1">
                  {[1,2,3].map((s) => (
                    <div key={s} className="flex items-center gap-1">
                      <div className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${
                        appStep > s ? 'bg-green-500 text-white' :
                        appStep === s ? 'bg-blue-600 text-white' :
                        'bg-gray-200 text-gray-400'
                      }`}>{appStep > s ? '✓' : s}</div>
                      {s < 3 && <div className={`w-8 h-0.5 ${appStep > s ? 'bg-green-500' : 'bg-gray-200'}`} />}
                    </div>
                  ))}
                  <span className="text-xs text-gray-400 ml-2">
                    {appStep === 1 ? 'Personal Info' : appStep === 2 ? 'Academic Info' : appStep === 3 ? 'Programme' : 'Done'}
                  </span>
                </div>
              </div>
              <button onClick={() => setView('login')} className="text-gray-400 hover:text-gray-600 p-1">
                <X size={22} />
              </button>
            </div>

            {/* Step content */}
            <div className="p-6 overflow-y-auto max-h-[65vh]">

              {/* ── STEP 1: Personal ── */}
              {appStep === 1 && (
                <div className="space-y-5">
                  {/* Admission level selector */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Admission Level *</label>
                    <select className="input-field" value={app.admission_level} onChange={(e) => setApp({ ...app, admission_level: e.target.value })}>
                      <option value="">-- Select Admission Level --</option>
                      {ADMISSION_LEVELS.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">How did you know about us?</label>
                    <select className="input-field" value={app.how_known} onChange={(e) => setApp({ ...app, how_known: e.target.value })}>
                      <option value="">-- Select --</option>
                      {HOW_KNOWN.map((h) => <option key={h}>{h}</option>)}
                    </select>
                  </div>

                  <div className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg">
                    Identification
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">First name *</label>
                      <input className="input-field" value={app.first_name} onChange={(e) => setApp({ ...app, first_name: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Country of Residence</label>
                      <input className="input-field" placeholder="Country" value={app.country_of_residence} onChange={(e) => setApp({ ...app, country_of_residence: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Last name *</label>
                      <input className="input-field" value={app.last_name} onChange={(e) => setApp({ ...app, last_name: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Residence Place</label>
                      <input className="input-field" placeholder="District / Sector / Cell / Village" value={app.residence_place} onChange={(e) => setApp({ ...app, residence_place: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Date of Birth</label>
                      <input type="date" className="input-field" value={app.date_of_birth} onChange={(e) => setApp({ ...app, date_of_birth: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Email *</label>
                      <input type="email" className="input-field" value={app.email} onChange={(e) => setApp({ ...app, email: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Marital Status</label>
                      <select className="input-field" value={app.marital_status} onChange={(e) => setApp({ ...app, marital_status: e.target.value })}>
                        <option value="">--</option>
                        {MARITAL_STATUSES.map((m) => <option key={m}>{m}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Phone Nber</label>
                      <input className="input-field" placeholder="Student" value={app.phone} onChange={(e) => setApp({ ...app, phone: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Sex</label>
                      <div className="flex gap-4 mt-2">
                        {GENDERS.map((g) => (
                          <label key={g} className="flex items-center gap-1.5 cursor-pointer">
                            <input type="radio" name="gender" value={g} checked={app.gender === g}
                              onChange={(e) => setApp({ ...app, gender: e.target.value })} />
                            <span className="text-sm text-gray-700">{g}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Emergency Phone</label>
                      <input className="input-field" placeholder="Emergency contact" value={app.emergency_phone} onChange={(e) => setApp({ ...app, emergency_phone: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Nationality</label>
                      <input className="input-field" value={app.nationality} onChange={(e) => setApp({ ...app, nationality: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Disabilities (separate with ,)</label>
                      <input className="input-field" placeholder="None if not applicable" value={app.disabilities} onChange={(e) => setApp({ ...app, disabilities: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Place of Birth</label>
                      <input className="input-field" placeholder="District / Sector / Cell" value={app.place_of_birth} onChange={(e) => setApp({ ...app, place_of_birth: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">ID/Passport No</label>
                      <input className="input-field" value={app.id_passport_no} onChange={(e) => setApp({ ...app, id_passport_no: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Father's name</label>
                      <input className="input-field" value={app.father_name} onChange={(e) => setApp({ ...app, father_name: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Mother's name</label>
                      <input className="input-field" value={app.mother_name} onChange={(e) => setApp({ ...app, mother_name: e.target.value })} />
                    </div>
                  </div>
                </div>
              )}

              {/* ── STEP 2: Academic ── */}
              {appStep === 2 && (
                <div className="space-y-5">
                  <div className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg">
                    Academic Information
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Institution Name</label>
                      <input className="input-field" value={app.institution_name} onChange={(e) => setApp({ ...app, institution_name: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Year of Passing</label>
                      <select className="input-field" value={app.year_of_passing} onChange={(e) => setApp({ ...app, year_of_passing: e.target.value })}>
                        <option value="">-- Select --</option>
                        {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                          <option key={y}>{y}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Combination</label>
                      <input className="input-field" placeholder="e.g. PCM, HEG, MCE..." value={app.combination} onChange={(e) => setApp({ ...app, combination: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Number of Principal Passes</label>
                      <input className="input-field" type="number" min="0" max="5" value={app.principal_passes} onChange={(e) => setApp({ ...app, principal_passes: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Degree/Certificate Nber</label>
                      <input className="input-field" value={app.degree_cert_number} onChange={(e) => setApp({ ...app, degree_cert_number: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Obtained Country</label>
                      <input className="input-field" value={app.obtained_country} onChange={(e) => setApp({ ...app, obtained_country: e.target.value })} />
                    </div>
                  </div>
                </div>
              )}

              {/* ── STEP 3: Programme ── */}
              {appStep === 3 && (
                <div className="space-y-5">
                  <div className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg">
                    Requested Programme
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Faculty</label>
                      <input className="input-field" placeholder="e.g. Faculty of Computing" value={app.faculty} onChange={(e) => setApp({ ...app, faculty: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Programme *</label>
                      <input className="input-field" placeholder="e.g. Computer Science" value={app.programme} onChange={(e) => setApp({ ...app, programme: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Department</label>
                      <input className="input-field" placeholder="e.g. Information Technology" value={app.department} onChange={(e) => setApp({ ...app, department: e.target.value })} />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Time of Study</label>
                      <select className="input-field" value={app.time_study} onChange={(e) => setApp({ ...app, time_study: e.target.value })}>
                        <option value="">-- Select --</option>
                        {TIME_STUDIES.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  {/* Documents note */}
                  <div className="bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg mt-4">
                    Documents
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {['Degree/Certificate', 'Transcripts', 'CV', 'ID/Passport', 'Motivation Letter'].map((doc) => (
                      <div key={doc} className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2">
                        <span className="text-xs font-medium text-gray-600 flex-1">{doc}</span>
                        <label className="flex items-center gap-1 text-xs text-blue-600 cursor-pointer hover:text-blue-800">
                          <Upload size={12} /> Choose File
                          <input type="file" className="hidden" />
                        </label>
                      </div>
                    ))}
                  </div>

                  {/* Declaration */}
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mt-2">
                    <p className="text-xs text-gray-600 leading-relaxed">
                      The information I have provided is complete and true. I understand that any omission of
                      information may lead to delay and/or cancellation of my admission. I also understand that
                      any falsification of admission documents leads to immediate cancellation of my application.
                    </p>
                  </div>
                </div>
              )}

              {/* ── STEP 4: Success ── */}
              {appStep === 4 && appResult && (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                    <CheckCircle size={40} className="text-green-500" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Application Submitted!</h3>
                  <p className="text-gray-500 text-sm mb-6">
                    Your admission application has been received successfully.
                  </p>
                  <div className="bg-blue-50 rounded-xl p-5 mb-6 text-left space-y-2 max-w-xs mx-auto">
                    <div className="flex justify-between">
                      <span className="text-xs text-gray-500">Application No.</span>
                      <span className="text-sm font-bold text-blue-700 font-mono">{appResult.application_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-gray-500">Status</span>
                      <span className="text-xs font-semibold text-yellow-600 capitalize">{appResult.status}</span>
                    </div>
                  </div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-6">
                    <p className="text-xs text-yellow-800">
                      <strong>Important:</strong> Save your application number <strong>{appResult.application_number}</strong>.
                      You will need it to check your application status.
                    </p>
                  </div>
                  <button onClick={() => setView('login')} className="btn-primary w-full max-w-xs">
                    Back to Login
                  </button>
                </div>
              )}
            </div>

            {/* Footer nav */}
            {appStep < 4 && (
              <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                <button
                  onClick={() => appStep > 1 ? setAppStep(appStep - 1) : setView('login')}
                  className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
                >
                  <ArrowLeft size={16} />
                  {appStep === 1 ? 'Cancel' : 'Back'}
                </button>

                {appStep < 3 ? (
                  <button
                    onClick={() => {
                      if (appStep === 1 && (!app.first_name || !app.last_name || !app.email)) {
                        toast.error('First name, last name and email are required');
                        return;
                      }
                      setAppStep(appStep + 1);
                    }}
                    className="btn-primary flex items-center gap-2"
                  >
                    Next <ArrowRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={handleAppSubmit}
                    disabled={appLoading}
                    className="btn-primary flex items-center gap-2"
                    style={{ background: '#16a34a' }}
                  >
                    {appLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                    {appLoading ? 'Submitting...' : 'Submit Application'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
