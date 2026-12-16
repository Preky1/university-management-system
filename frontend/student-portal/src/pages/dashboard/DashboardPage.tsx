import { useQuery } from '@tanstack/react-query';
import { BookOpen, Calendar, BarChart2, AlertCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../store/authStore';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: courses } = useQuery({
    queryKey: ['my-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  const { data: attendance } = useQuery({
    queryKey: ['my-attendance'],
    queryFn: () => api.get('/attendance/student/me').then((r) => r.data.data),
  });

  const { data: invoices } = useQuery({
    queryKey: ['my-invoices'],
    queryFn: () => api.get('/finance/invoices').then((r) => r.data.data),
  });

  const profile = user?.profile as Record<string, unknown> | null;
  const firstName = profile?.first_name as string || user?.username || 'Student';

  const avgAttendance = attendance?.length
    ? Math.round(
        attendance.reduce((sum: number, c: Record<string, unknown>) => sum + parseFloat((c.attendance_percentage as string) || '0'), 0) /
          attendance.length
      )
    : 0;

  const outstandingInvoices = invoices?.filter((i: Record<string, unknown>) => i.status !== 'paid') || [];

  const recentCourses = (courses || []).slice(0, 3);

  const quickActions = [
    { label: 'View marksheet', to: '/marks', color: 'bg-blue-50 text-blue-700' },
    { label: 'Pay fees', to: '/pay-fees', color: 'bg-green-50 text-green-700' },
    { label: 'Create invoice', to: '/invoices', color: 'bg-purple-50 text-purple-700' },
    { label: 'Submit request', to: '/requests', color: 'bg-orange-50 text-orange-700' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {firstName}</h1>
        <p className="text-gray-500 text-sm mt-0.5">Your academic and financial overview</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Enrolled Courses</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{courses?.length ?? '—'}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Attendance</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{avgAttendance}%</p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Outstanding Fees</p>
          <p className="text-sm font-semibold text-blue-600 mt-1 flex items-center gap-1">
            {outstandingInvoices.length > 0 ? (
              <><AlertCircle size={14} /> {outstandingInvoices.length} invoice{outstandingInvoices.length > 1 ? 's' : ''}</>
            ) : (
              'All clear'
            )}
          </p>
        </div>
        <div className="stat-card">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Registration</p>
          <p className="text-sm font-bold text-gray-900 mt-1">{profile?.registration_number as string || user?.username}</p>
        </div>
      </div>

      {/* Main grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recently accessed courses */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <BookOpen size={18} className="text-blue-600" /> Recently accessed courses
            </h2>
            <button onClick={() => navigate('/my-courses')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight size={12} />
            </button>
          </div>
          {recentCourses.length === 0 ? (
            <p className="text-sm text-gray-400">No courses enrolled yet.</p>
          ) : (
            <div className="space-y-3">
              {recentCourses.map((c: Record<string, unknown>) => (
                <button
                  key={c.id as string}
                  onClick={() => navigate(`/my-courses/${c.id}`)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors text-left"
                >
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded min-w-[60px] text-center">
                    {c.code as string}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{c.title as string}</p>
                    <p className="text-xs text-gray-400">{c.semester_name as string}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart2 size={18} className="text-blue-600" /> Quick actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((a) => (
              <button
                key={a.to}
                onClick={() => navigate(a.to)}
                className={`${a.color} rounded-lg px-4 py-3 text-sm font-medium text-left hover:opacity-90 transition-opacity`}
              >
                {a.label}
              </button>
            ))}
          </div>

          {/* Attendance summary */}
          {attendance && attendance.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1">
                <Calendar size={12} /> Attendance
              </p>
              <div className="space-y-2">
                {attendance.slice(0, 3).map((a: Record<string, unknown>) => (
                  <div key={a.code as string} className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 truncate max-w-[120px]">{a.title as string}</span>
                    <span className={`text-xs font-semibold ${parseFloat(a.attendance_percentage as string) >= 75 ? 'text-green-600' : 'text-red-500'}`}>
                      {a.attendance_percentage as string}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
