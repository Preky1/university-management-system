import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Loader2, CheckCircle, Upload, X, GraduationCap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const ADMISSION_LEVELS = ['Certificate', 'Diploma', 'Bachelor', 'Masters', 'PhD'];
const TIME_STUDIES = ['Day', 'Evening', 'Weekend', 'Online'];
const HOW_KNOWN = ['Social Media', 'Friend/Family', 'Newspaper', 'Radio/TV', 'Website', 'Other'];

interface DocFile { name: string; file: File | null; }

const DOC_FIELDS = [
  { key: 'degree',      label: 'Degree / Certificate' },
  { key: 'transcripts', label: 'Transcripts'           },
  { key: 'cv',          label: 'CV'                    },
  { key: 'id_passport', label: 'ID / Passport'         },
  { key: 'motivation',  label: 'Motivation Letter'     },
];

export default function ApplicationFormPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ application_number: string; status: string } | null>(null);

  // Documents state
  const [docs, setDocs] = useState<Record<string, DocFile>>({
    degree:      { name: 'Degree / Certificate', file: null },
    transcripts: { name: 'Transcripts',           file: null },
    cv:          { name: 'CV',                    file: null },
    id_passport: { name: 'ID / Passport',         file: null },
    motivation:  { name: 'Motivation Letter',     file: null },
  });

  const [app, setApp] = useState({
    // Step 1 — Personal
    first_name: '', last_name: '', date_of_birth: '', gender: '',
    nationality: '', marital_status: '', place_of_birth: '',
    email: '', phone: '', emergency_phone: '', disabilities: '',
    id_passport_no: '', father_name: '', mother_name: '',
    country_of_residence: '', residence_place: '', how_known: '',
    // Step 2 — Academic
    institution_name: '', year_of_passing: '', combination: '',
    principal_passes: '', degree_cert_number: '', obtained_country: '',
    // Step 3 — Programme
    admission_level: '', faculty: '', programme: '', department: '', time_study: '',
  });

  const setField = (key: string, value: string) => setApp((prev) => ({ ...prev, [key]: value }));

  const handleDocChange = (key: string, file: File | null) => {
    setDocs((prev) => ({ ...prev, [key]: { ...prev[key], file } }));
  };

  const removeDoc = (key: string) => {
    setDocs((prev) => ({ ...prev, [key]: { ...prev[key], file: null } }));
  };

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

  const stepLabels = ['Personal', 'Academic', 'Programme', 'Done'];

  // ── Step progress bar ─────────────────────────────────
  const StepBar = () => (
    <div className="flex items-center gap-1 mb-6">
      {[1, 2, 3].map((s) => (
        <div key={s} className="flex items-center gap-1">
          <div
            className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
              step > s
                ? 'bg-green-500 text-white'
                : step === s
                ? 'text-white'
                : 'bg-gray-200 text-gray-400'
            }`}
            style={step === s ? { background: '#1d4ed8' } : {}}
          >
            {step > s ? '✓' : s}
          </div>
          <span className={`text-xs font-medium ${step === s ? 'text-primary-700' : 'text-gray-400'}`}>
            {stepLabels[s - 1]}
          </span>
          {s < 3 && <div className={`flex-1 h-0.5 w-8 mx-1 rounded ${step > s ? 'bg-green-500' : 'bg-gray-200'}`} />}
        </div>
      ))}
    </div>
  );

  // ── Field helpers ─────────────────────────────────────
  const Field = ({ label, reqd, children }: { label: string; reqd?: boolean; children: React.ReactNode }) => (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label} {reqd && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );

  const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input {...props} className="input-field" />
  );

  const Select = ({ options, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { options: string[] }) => (
    <select {...props} className="input-field">
      <option value="">-- Select --</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );

  // ── SUCCESS ───────────────────────────────────────────
  if (step === 4 && result) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4"
           style={{ background: 'linear-gradient(135deg, #152b47 0%, #1d4ed8 100%)' }}>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
          <p className="text-gray-500 text-sm mb-6">
            Your admission application has been received successfully.
          </p>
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
              <strong>Important:</strong> Save your application number <strong>{result.application_number}</strong>.
              Use it to check your application status on the login page.
            </p>
          </div>
          <button onClick={() => navigate('/login')} className="btn-primary w-full py-3">
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  // ── FORM PAGES ────────────────────────────────────────
  return (
    <div className="min-h-screen"
         style={{ background: 'linear-gradient(135deg, #152b47 0%, #1d4ed8 100%)' }}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="font-bold text-white">Student Admission Form</span>
        </div>
        <button onClick={() => navigate('/login')}
          className="text-white/60 hover:text-white p-1">
          <X size={20} />
        </button>
      </div>

      {/* Main content */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Step header */}
          <div className="px-6 pt-6 pb-4 border-b border-gray-100">
            <StepBar />
            <h2 className="text-lg font-bold text-gray-900">
              {step === 1 ? 'Personal Information' :
               step === 2 ? 'Academic Information' :
               'Requested Programme & Documents'}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Step {step} of 3 — {step === 1 ? 'Your identification and contact details' :
                                   step === 2 ? 'Your educational background' :
                                   'Programme selection and supporting documents'}
            </p>
          </div>

          {/* Form body */}
          <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>

            {/* ── STEP 1: PERSONAL ── */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    How did you know about us?
                  </label>
                  <Select options={HOW_KNOWN} value={app.how_known}
                    onChange={(e) => setField('how_known', e.target.value)} />
                </div>

                {/* Blue section header */}
                <div className="rounded-lg px-4 py-2 text-white text-sm font-semibold"
                     style={{ background: '#1d4ed8' }}>
                  Identification
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="First name" reqd>
                    <Input placeholder="First name" value={app.first_name}
                      onChange={(e) => setField('first_name', e.target.value)} />
                  </Field>
                  <Field label="Country of Residence">
                    <Input placeholder="Country" value={app.country_of_residence}
                      onChange={(e) => setField('country_of_residence', e.target.value)} />
                  </Field>
                  <Field label="Last name" reqd>
                    <Input placeholder="Last name" value={app.last_name}
                      onChange={(e) => setField('last_name', e.target.value)} />
                  </Field>
                  <Field label="Residence Place">
                    <Input placeholder="District / Sector / Cell / Village"
                      value={app.residence_place}
                      onChange={(e) => setField('residence_place', e.target.value)} />
                  </Field>
                  <Field label="Date of Birth">
                    <Input type="date" value={app.date_of_birth}
                      onChange={(e) => setField('date_of_birth', e.target.value)} />
                  </Field>
                  <Field label="Email" reqd>
                    <Input type="email" placeholder="email@example.com" value={app.email}
                      onChange={(e) => setField('email', e.target.value)} />
                  </Field>
                  <Field label="Marital Status">
                    <Select options={['Single','Married','Divorced','Widowed']}
                      value={app.marital_status}
                      onChange={(e) => setField('marital_status', e.target.value)} />
                  </Field>
                  <Field label="Phone Number">
                    <Input placeholder="Student phone" value={app.phone}
                      onChange={(e) => setField('phone', e.target.value)} />
                  </Field>
                  <Field label="Sex">
                    <div className="flex gap-4 mt-2">
                      {['Male','Female'].map((g) => (
                        <label key={g} className="flex items-center gap-2 cursor-pointer">
                          <input type="radio" name="gender" value={g}
                            checked={app.gender === g}
                            onChange={(e) => setField('gender', e.target.value)}
                            className="w-4 h-4 text-primary-700" />
                          <span className="text-sm text-gray-700">{g}</span>
                        </label>
                      ))}
                    </div>
                  </Field>
                  <Field label="Emergency Phone">
                    <Input placeholder="Emergency contact" value={app.emergency_phone}
                      onChange={(e) => setField('emergency_phone', e.target.value)} />
                  </Field>
                  <Field label="Nationality">
                    <Input placeholder="Nationality" value={app.nationality}
                      onChange={(e) => setField('nationality', e.target.value)} />
                  </Field>
                  <Field label="Disabilities (separate with ,)">
                    <Input placeholder="None if not applicable" value={app.disabilities}
                      onChange={(e) => setField('disabilities', e.target.value)} />
                  </Field>
                  <Field label="Place of Birth">
                    <Input placeholder="District / Sector / Cell" value={app.place_of_birth}
                      onChange={(e) => setField('place_of_birth', e.target.value)} />
                  </Field>
                  <Field label="ID / Passport No">
                    <Input value={app.id_passport_no}
                      onChange={(e) => setField('id_passport_no', e.target.value)} />
                  </Field>
                  <Field label="Father's name">
                    <Input value={app.father_name}
                      onChange={(e) => setField('father_name', e.target.value)} />
                  </Field>
                  <Field label="Mother's name">
                    <Input value={app.mother_name}
                      onChange={(e) => setField('mother_name', e.target.value)} />
                  </Field>
                </div>
              </div>
            )}

            {/* ── STEP 2: ACADEMIC ── */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="rounded-lg px-4 py-2 text-white text-sm font-semibold"
                     style={{ background: '#1d4ed8' }}>
                  Academic Information
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Institution Name">
                    <Input placeholder="Name of school/university" value={app.institution_name}
                      onChange={(e) => setField('institution_name', e.target.value)} />
                  </Field>
                  <Field label="Year of Passing">
                    <select className="input-field" value={app.year_of_passing}
                      onChange={(e) => setField('year_of_passing', e.target.value)}>
                      <option value="">-- Select --</option>
                      {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map((y) => (
                        <option key={y} value={String(y)}>{y}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Combination">
                    <Input placeholder="e.g. PCM, HEG, MCE" value={app.combination}
                      onChange={(e) => setField('combination', e.target.value)} />
                  </Field>
                  <Field label="Number of Principal Passes">
                    <Input type="number" min="0" max="5" value={app.principal_passes}
                      onChange={(e) => setField('principal_passes', e.target.value)} />
                  </Field>
                  <Field label="Degree / Certificate Number">
                    <Input value={app.degree_cert_number}
                      onChange={(e) => setField('degree_cert_number', e.target.value)} />
                  </Field>
                  <Field label="Obtained Country">
                    <Input value={app.obtained_country}
                      onChange={(e) => setField('obtained_country', e.target.value)} />
                  </Field>
                </div>
              </div>
            )}

            {/* ── STEP 3: PROGRAMME + DOCUMENTS ── */}
            {step === 3 && (
              <div className="space-y-5">
                {/* Admission level at the top */}
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Admission Level" reqd>
                    <Select options={ADMISSION_LEVELS} value={app.admission_level}
                      onChange={(e) => setField('admission_level', e.target.value)} />
                  </Field>
                  <Field label="Time of Study">
                    <Select options={TIME_STUDIES} value={app.time_study}
                      onChange={(e) => setField('time_study', e.target.value)} />
                  </Field>
                </div>

                <div className="rounded-lg px-4 py-2 text-white text-sm font-semibold"
                     style={{ background: '#1d4ed8' }}>
                  Requested Programme
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Faculty">
                    <Input placeholder="e.g. Faculty of Computing" value={app.faculty}
                      onChange={(e) => setField('faculty', e.target.value)} />
                  </Field>
                  <Field label="Programme" reqd>
                    <Input placeholder="e.g. Computer Science" value={app.programme}
                      onChange={(e) => setField('programme', e.target.value)} />
                  </Field>
                  <Field label="Department">
                    <Input placeholder="e.g. Information Technology" value={app.department}
                      onChange={(e) => setField('department', e.target.value)} />
                  </Field>
                </div>

                {/* Documents */}
                <div className="rounded-lg px-4 py-2 text-white text-sm font-semibold"
                     style={{ background: '#1d4ed8' }}>
                  Documents
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {DOC_FIELDS.map((doc) => {
                    const current = docs[doc.key];
                    return (
                      <div key={doc.key}
                           className="flex items-center justify-between border border-gray-200 rounded-xl px-4 py-3 hover:border-primary-300 transition-colors">
                        <span className="text-sm font-medium text-gray-700">{doc.label}</span>
                        {current.file ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-green-600 font-medium truncate max-w-[80px]">
                              {current.file.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeDoc(doc.key)}
                              className="text-red-400 hover:text-red-600"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <label className="flex items-center gap-1.5 text-xs text-primary-600 cursor-pointer hover:text-primary-800 font-medium">
                            <Upload size={13} />
                            Choose File
                            <input
                              type="file"
                              className="hidden"
                              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                              onChange={(e) => handleDocChange(doc.key, e.target.files?.[0] || null)}
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Declaration */}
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

          {/* Footer navigation */}
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-gray-50">
            <button
              onClick={() => step > 1 ? setStep(step - 1) : navigate('/login')}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 font-medium"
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
                className="flex items-center gap-2 px-8 py-2.5 rounded-full font-semibold text-white transition-all disabled:opacity-50"
                style={{ background: '#16a34a' }}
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
