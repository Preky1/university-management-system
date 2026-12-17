import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Loader2, CheckCircle, Upload, X, GraduationCap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

// ── Constants — defined outside component, never recreated ──
const ADMISSION_LEVELS = ['Certificate', 'Diploma', 'Bachelor', 'Masters', 'PhD'];
const TIME_STUDIES     = ['Day', 'Evening', 'Weekend', 'Online'];
const HOW_KNOWN        = ['Social Media', 'Friend/Family', 'Newspaper', 'Radio/TV', 'Website', 'Other'];
const MARITAL_STATUSES = ['Single', 'Married', 'Divorced', 'Widowed'];
const STEP_LABELS      = ['Personal', 'Academic', 'Programme'];

const DOC_FIELDS = [
  { key: 'degree',      label: 'Degree / Certificate' },
  { key: 'transcripts', label: 'Transcripts'           },
  { key: 'cv',          label: 'CV'                    },
  { key: 'id_passport', label: 'ID / Passport'         },
  { key: 'motivation',  label: 'Motivation Letter'     },
];

// ── Reusable UI — defined OUTSIDE main component ────────────
// This is critical: components defined inside a function are
// recreated on every render, forcing React to remount the DOM
// node and losing focus.

const SectionHeader = ({ children }: { children: React.ReactNode }) => (
  <div
    className="rounded-lg px-4 py-2 text-white text-sm font-semibold"
    style={{ background: '#1d4ed8' }}
  >
    {children}
  </div>
);

// ── Main page ────────────────────────────────────────────────
export default function ApplicationFormPage() {
  const navigate = useNavigate();
  const [step, setStep]       = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<{ application_number: string; status: string } | null>(null);

  const [docs, setDocs] = useState<Record<string, { file: File | null }>>({
    degree:      { file: null },
    transcripts: { file: null },
    cv:          { file: null },
    id_passport: { file: null },
    motivation:  { file: null },
  });

  const [app, setApp] = useState({
    first_name: '', last_name: '', date_of_birth: '', gender: '',
    nationality: '', marital_status: '', place_of_birth: '',
    email: '', phone: '', emergency_phone: '', disabilities: '',
    id_passport_no: '', father_name: '', mother_name: '',
    country_of_residence: '', residence_place: '', how_known: '',
    institution_name: '', year_of_passing: '', combination: '',
    principal_passes: '', degree_cert_number: '', obtained_country: '',
    admission_level: '', faculty: '', programme: '', department: '', time_study: '',
  });

  // Single stable updater — never recreated as a new function ref
  // because it uses the functional form of setState
  const setField = (key: keyof typeof app) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setApp((prev) => ({ ...prev, [key]: e.target.value }));

  const setRadio = (key: keyof typeof app, value: string) =>
    setApp((prev) => ({ ...prev, [key]: value }));

  const handleDocChange = (key: string) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setDocs((prev) => ({ ...prev, [key]: { file: e.target.files?.[0] || null } }));

  const removeDoc = (key: string) =>
    setDocs((prev) => ({ ...prev, [key]: { file: null } }));

  const validateStep = () => {
    if (step === 1 && (!app.first_name || !app.last_name || !app.email)) {
      toast.error('First name, last name and email are required');
      return false;
    }
    if (step === 3 && (!app.programme || !app.admission_level)) {
      toast.error('Programme and admission level are required');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/admissions/apply', app);
      setResult(data.data);
      setStep(4);
    } catch (err: unknown) {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Submission failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Success screen ───────────────────────────────────
  if (step === 4 && result) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4"
           style={{ background: 'linear-gradient(135deg, #152b47 0%, #1d4ed8 100%)' }}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-500 text-sm mb-6">Your application has been received successfully.</p>
          <div className="bg-blue-50 rounded-xl p-5 mb-5 text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-xs text-gray-500">Application Number</span>
              <span className="text-sm font-bold text-primary-700 font-mono">{result.application_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs text-gray-500">Status</span>
              <span className="text-xs font-semibold capitalize text-yellow-600">{result.status}</span>
            </div>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-6">
            <p className="text-xs text-yellow-800">
              <strong>Save your number:</strong> <strong>{result.application_number}</strong>.
              Use it to check your status on the login page.
            </p>
          </div>
          <button onClick={() => navigate('/login')} className="btn-primary w-full py-3">
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  // ── Form ─────────────────────────────────────────────
  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #152b47 0%, #1d4ed8 100%)' }}>

      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="font-bold text-white">Student Admission Form</span>
        </div>
        <button onClick={() => navigate('/login')} className="text-white/60 hover:text-white p-1">
          <X size={20} />
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">

          {/* Step header */}
          <div className="px-6 pt-6 pb-4 border-b border-gray-100">
            {/* Progress */}
            <div className="flex items-center gap-2 mb-5">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center"
                    style={{
                      background: step > s ? '#16a34a' : step === s ? '#1d4ed8' : '#e5e7eb',
                      color: step >= s ? '#fff' : '#9ca3af',
                    }}
                  >
                    {step > s ? '✓' : s}
                  </div>
                  <span
                    className="text-xs font-medium"
                    style={{ color: step === s ? '#1d4ed8' : '#9ca3af' }}
                  >
                    {STEP_LABELS[s - 1]}
                  </span>
                  {s < 3 && (
                    <div
                      className="h-0.5 w-8 rounded"
                      style={{ background: step > s ? '#16a34a' : '#e5e7eb' }}
                    />
                  )}
                </div>
              ))}
            </div>

            <h2 className="text-lg font-bold text-gray-900">
              {step === 1 ? 'Personal Information' :
               step === 2 ? 'Academic Information' :
               'Requested Programme & Documents'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Step {step} of 3 —{' '}
              {step === 1 ? 'Your identification and contact details' :
               step === 2 ? 'Your educational background' :
               'Programme selection and supporting documents'}
            </p>
          </div>

          {/* Scrollable body */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 290px)' }}>

            {/* ── STEP 1: PERSONAL ── */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    How did you know about us?
                  </label>
                  <select className="input-field" value={app.how_known} onChange={setField('how_known')}>
                    <option value="">-- Select --</option>
                    {HOW_KNOWN.map((o) => <option key={o}>{o}</option>)}
                  </select>
                </div>

                <SectionHeader>Identification</SectionHeader>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">First name *</label>
                    <input className="input-field" placeholder="First name"
                      value={app.first_name} onChange={setField('first_name')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Country of Residence</label>
                    <input className="input-field" placeholder="Country"
                      value={app.country_of_residence} onChange={setField('country_of_residence')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Last name *</label>
                    <input className="input-field" placeholder="Last name"
                      value={app.last_name} onChange={setField('last_name')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Residence Place</label>
                    <input className="input-field" placeholder="District / Sector / Cell"
                      value={app.residence_place} onChange={setField('residence_place')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Date of Birth</label>
                    <input type="date" className="input-field"
                      value={app.date_of_birth} onChange={setField('date_of_birth')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Email *</label>
                    <input type="email" className="input-field" placeholder="email@example.com"
                      value={app.email} onChange={setField('email')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Marital Status</label>
                    <select className="input-field" value={app.marital_status} onChange={setField('marital_status')}>
                      <option value="">-- Select --</option>
                      {MARITAL_STATUSES.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number</label>
                    <input className="input-field" placeholder="e.g. +250788123456"
                      value={app.phone} onChange={setField('phone')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Sex</label>
                    <div className="flex gap-5 mt-2">
                      {['Male', 'Female'].map((g) => (
                        <label key={g} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="gender"
                            value={g}
                            checked={app.gender === g}
                            onChange={() => setRadio('gender', g)}
                            className="w-4 h-4"
                            style={{ accentColor: '#1d4ed8' }}
                          />
                          <span className="text-sm text-gray-700">{g}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Emergency Phone</label>
                    <input className="input-field" placeholder="Emergency contact"
                      value={app.emergency_phone} onChange={setField('emergency_phone')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Nationality</label>
                    <input className="input-field" placeholder="e.g. Rwandan"
                      value={app.nationality} onChange={setField('nationality')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Disabilities</label>
                    <input className="input-field" placeholder="None if not applicable"
                      value={app.disabilities} onChange={setField('disabilities')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Place of Birth</label>
                    <input className="input-field" placeholder="District / Sector / Cell"
                      value={app.place_of_birth} onChange={setField('place_of_birth')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">ID / Passport No</label>
                    <input className="input-field"
                      value={app.id_passport_no} onChange={setField('id_passport_no')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Father's name</label>
                    <input className="input-field"
                      value={app.father_name} onChange={setField('father_name')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Mother's name</label>
                    <input className="input-field"
                      value={app.mother_name} onChange={setField('mother_name')} />
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 2: ACADEMIC ── */}
            {step === 2 && (
              <div className="space-y-4">
                <SectionHeader>Academic Information</SectionHeader>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Institution Name</label>
                    <input className="input-field" placeholder="School / University name"
                      value={app.institution_name} onChange={setField('institution_name')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Year of Passing</label>
                    <select className="input-field" value={app.year_of_passing} onChange={setField('year_of_passing')}>
                      <option value="">-- Select --</option>
                      {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                        <option key={y} value={String(y)}>{y}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Combination</label>
                    <input className="input-field" placeholder="e.g. PCM, HEG, MCE"
                      value={app.combination} onChange={setField('combination')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Principal Passes</label>
                    <input type="number" min="0" max="5" className="input-field"
                      value={app.principal_passes} onChange={setField('principal_passes')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Degree / Certificate No</label>
                    <input className="input-field"
                      value={app.degree_cert_number} onChange={setField('degree_cert_number')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Obtained Country</label>
                    <input className="input-field"
                      value={app.obtained_country} onChange={setField('obtained_country')} />
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 3: PROGRAMME + DOCUMENTS ── */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Admission Level *</label>
                    <select className="input-field" value={app.admission_level} onChange={setField('admission_level')}>
                      <option value="">-- Select --</option>
                      {ADMISSION_LEVELS.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Time of Study</label>
                    <select className="input-field" value={app.time_study} onChange={setField('time_study')}>
                      <option value="">-- Select --</option>
                      {TIME_STUDIES.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                <SectionHeader>Requested Programme</SectionHeader>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Faculty</label>
                    <input className="input-field" placeholder="e.g. Faculty of Computing"
                      value={app.faculty} onChange={setField('faculty')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Programme *</label>
                    <input className="input-field" placeholder="e.g. Computer Science"
                      value={app.programme} onChange={setField('programme')} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                    <input className="input-field" placeholder="e.g. Information Technology"
                      value={app.department} onChange={setField('department')} />
                  </div>
                </div>

                <SectionHeader>Documents</SectionHeader>

                <div className="grid grid-cols-2 gap-3">
                  {DOC_FIELDS.map((doc) => (
                    <div
                      key={doc.key}
                      className="flex items-center justify-between border border-gray-200 rounded-xl px-4 py-3 hover:border-blue-300 transition-colors"
                    >
                      <span className="text-sm font-medium text-gray-700">{doc.label}</span>
                      {docs[doc.key].file ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-green-600 font-medium truncate max-w-[80px]">
                            {docs[doc.key].file!.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeDoc(doc.key)}
                            className="text-red-400 hover:text-red-600 flex-shrink-0"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <label className="flex items-center gap-1.5 text-xs font-medium cursor-pointer hover:opacity-80 flex-shrink-0"
                               style={{ color: '#1d4ed8' }}>
                          <Upload size={13} />
                          Choose File
                          <input
                            type="file"
                            className="hidden"
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={handleDocChange(doc.key)}
                          />
                        </label>
                      )}
                    </div>
                  ))}
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                  <p className="text-xs text-gray-600 leading-relaxed">
                    The information I have provided is complete and true. I understand that any
                    omission of information may lead to delay and/or cancellation of my admission.
                    I also understand that any falsification of admission documents leads to
                    immediate cancellation of my application.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer nav */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50">
            <button
              onClick={() => step > 1 ? setStep(step - 1) : navigate('/login')}
              className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-800"
            >
              <ArrowLeft size={16} />
              {step === 1 ? 'Back to Login' : 'Back'}
            </button>

            {step < 3 ? (
              <button
                onClick={() => { if (validateStep()) setStep(step + 1); }}
                className="btn-primary flex items-center gap-2 px-6 py-2.5"
              >
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading || !app.programme || !app.admission_level}
                className="flex items-center gap-2 px-8 py-2.5 rounded-full font-semibold text-white disabled:opacity-50"
                style={{ background: loading ? '#16a34a99' : '#16a34a' }}
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
