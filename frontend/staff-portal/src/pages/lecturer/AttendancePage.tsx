import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Plus, Check, Clock, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Course { id: string; code: string; title: string; }
interface Session { id: string; session_date: string; topic: string; status: string; course_code: string; course_title: string; }
interface AttRecord { id: string; registration_number: string; first_name: string; last_name: string; status: string; }

export default function AttendancePage() {
  const qc = useQueryClient();
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ course_id: '', session_date: new Date().toISOString().split('T')[0], topic: '' });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ['lecturer-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  const { data: session, isLoading: loadingSession } = useQuery({
    queryKey: ['session', selectedSession],
    queryFn: () => api.get(`/attendance/sessions/${selectedSession}`).then((r) => r.data.data),
    enabled: !!selectedSession,
  });

  const createSession = useMutation({
    mutationFn: () => api.post('/attendance/sessions', createForm),
    onSuccess: (res) => {
      toast.success('Session created');
      setSelectedSession(res.data.data.id);
      setShowCreate(false);
      qc.invalidateQueries({ queryKey: ['session'] });
    },
    onError: () => toast.error('Failed to create session'),
  });

  const updateRecord = useMutation({
    mutationFn: ({ recordId, status }: { recordId: string; status: string }) =>
      api.patch(`/attendance/records/${recordId}`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['session', selectedSession] }); },
  });

  const closeSession = useMutation({
    mutationFn: () => api.patch(`/attendance/sessions/${selectedSession}/close`, {}),
    onSuccess: () => { toast.success('Session closed'); qc.invalidateQueries({ queryKey: ['session', selectedSession] }); },
  });

  const statusIcon = (s: string) => {
    if (s === 'present') return <Check size={14} className="text-green-600" />;
    if (s === 'late') return <Clock size={14} className="text-yellow-500" />;
    return <X size={14} className="text-red-500" />;
  };

  const statusColor: Record<string, string> = {
    present: 'bg-green-50 border-green-200', late: 'bg-yellow-50 border-yellow-200',
    absent: 'bg-red-50 border-red-200', excused: 'bg-blue-50 border-blue-200',
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Calendar size={22} className="text-blue-600" /> Attendance
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Create sessions and record attendance</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Session
        </button>
      </div>

      {/* Create session form */}
      {showCreate && (
        <div className="card border-2 border-blue-100 space-y-4">
          <h3 className="font-semibold text-gray-900">Create Attendance Session</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Course</label>
              <select className="input-field" value={createForm.course_id}
                onChange={(e) => setCreateForm({ ...createForm, course_id: e.target.value })}>
                <option value="">— Select course —</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
              <input type="date" className="input-field" value={createForm.session_date}
                onChange={(e) => setCreateForm({ ...createForm, session_date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Topic (optional)</label>
              <input type="text" className="input-field" placeholder="Lecture topic"
                value={createForm.topic} onChange={(e) => setCreateForm({ ...createForm, topic: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button onClick={() => createSession.mutate()} disabled={!createForm.course_id || createSession.isPending}
              className="btn-primary flex items-center gap-2">
              {createSession.isPending ? <Loader2 size={14} className="animate-spin" /> : null}
              Create Session
            </button>
          </div>
        </div>
      )}

      {/* Active session */}
      {selectedSession && (
        <div className="card">
          {loadingSession ? (
            <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
          ) : session ? (
            <>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{session.session?.course_code} — {session.session?.course_title}</h3>
                  <p className="text-sm text-gray-500">{new Date(session.session?.session_date).toLocaleDateString()}</p>
                  {session.session?.topic && <p className="text-xs text-gray-400 mt-0.5">{session.session.topic}</p>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${session.session?.status === 'open' ? 'badge-green' : 'badge-gray'}`}>
                    {session.session?.status}
                  </span>
                  {session.session?.status === 'open' && (
                    <button onClick={() => closeSession.mutate()} className="btn-secondary text-xs py-1">
                      Close Session
                    </button>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-4 gap-3 mb-4">
                {['present', 'late', 'absent', 'excused'].map((s) => {
                  const count = session.records?.filter((r: AttRecord) => r.status === s).length || 0;
                  return (
                    <div key={s} className={`rounded-lg border p-3 text-center ${statusColor[s]}`}>
                      <p className="text-lg font-bold text-gray-900">{count}</p>
                      <p className="text-xs text-gray-500 capitalize">{s}</p>
                    </div>
                  );
                })}
              </div>

              {/* Student list */}
              <div className="space-y-2">
                {session.records?.map((r: AttRecord) => (
                  <div key={r.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center gap-3">
                      {statusIcon(r.status)}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{r.first_name} {r.last_name}</p>
                        <p className="text-xs text-gray-400">{r.registration_number}</p>
                      </div>
                    </div>
                    {session.session?.status === 'open' && (
                      <div className="flex gap-1">
                        {['present', 'late', 'absent', 'excused'].map((s) => (
                          <button key={s}
                            onClick={() => updateRecord.mutate({ recordId: r.id, status: s })}
                            className={`text-xs px-2 py-1 rounded capitalize transition-colors ${
                              r.status === s
                                ? 'bg-blue-600 text-white'
                                : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-400'
                            }`}
                          >{s}</button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </>
          ) : null}
        </div>
      )}

      {!selectedSession && !showCreate && (
        <div className="card text-center py-12">
          <Calendar size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Create a new session to start recording attendance</p>
        </div>
      )}
    </div>
  );
}
