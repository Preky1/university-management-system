import { useQuery } from '@tanstack/react-query';
import {
  BookOpen, Clock, FileText, CreditCard, Receipt,
  MessageSquare, Download, GraduationCap, AlertCircle,
  Search, BarChart2, User, ArrowRight, Bell,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import api from '../../services/api';

interface Course {
  id: string; code: string; title: string; credit_units: number;
  semester_name: string; department_name: string; enrolled_at: string;
}

interface AttendanceRow {
  code: string; title: string; attendance_percentage: string;
  present_count: number; total_sessions: number;
}

interface MarkRow {
  code: string; title: string; marks_obtained: string | null;
  max_marks: string; component: string; sort_order: number;
  lecturer_first: string; lecturer_last: string;
}

interface Invoice {
  id: string; balance: string; status: string;
}

interface Notification {
  id: string; title: string; message: string; type: string; is_read: boolean;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile as Record<string, unknown> | null;
  const firstName = (profile?.first_name as string) || user?.username || 'Student';
  const registrationNo = (profile?.registration_number as string) || user?.username;

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ['my-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  const { data: attendance = [] } = useQuery<AttendanceRow[]>({
    queryKey: ['my-attendance'],
    queryFn: () => api.get('/attendance/student/me').then((r) => r.data.data),
  });

  const { data: marks = [] } = useQuery<MarkRow[]>({
    queryKey: ['my-marks'],
    queryFn: () => api.get('/marks/student/me').then((r) => r.data.data),
  });

  const { data: invoices = [] } = useQuery<Invoice[]>({
    queryKey: ['my-invoices'],
    queryFn: () => api.get('/finance/invoices').then((r) => r.data.data),
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then((r) => r.data.data),
  });

  // Computed stats
  const avgAttendance = attendance.length
    ? Math.round(
        attendance.reduce((s, c) => s + parseFloat(c.attendance_percentage || '0'), 0) /
          attendance.length
      )
    : 0;

  const outstandingBalance = invoices
    .filter((i) => i.status !== 'paid')
    .reduce((s, i) => s + parseFloat(i.balance || '0'), 0);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  // Grade calculation per course
  const courseGrades: Record<string, { total: number; max: number }> = {};
  marks.forEach((m) => {
    if (!courseGrades[m.code]) courseGrades[m.code] = { total: 0, max: 0 };
    courseGrades[m.code].total += parseFloat(m.marks_obtained || '0');
    courseGrades[m.code].max   += parseFloat(m.max_marks || '0');
  });

  const getGrade = (pct: number) => {
    if (pct >= 80) return { g: 'A', color: '#16a34a' };
    if (pct >= 70) return { g: 'B', color: '#1d4ed8' };
    if (pct >= 60) return { g: 'C', color: '#d97706' };
    if (pct >= 50) return { g: 'D', color: '#ea580c' };
    return { g: 'F', color: '#dc2626' };
  };

  // Recently accessed = first 3 by enrolled_at DESC (already ordered by backend)
  const recentCourses = courses.slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* ── Welcome banner ── */}
      <div className="announce-banner relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white mb-1">
            Welcome Back, {firstName} 👋
          </h2>
          <p className="text-blue-100 text-sm">
            {registrationNo} &nbsp;·&nbsp; {(profile?.programme_id as string) ? 'BSc Software Engineering' : 'Student'}
          </p>
        </div>
        {/* Notifications badge */}
        {unreadCount > 0 && (
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-white/15 rounded-full px-3 py-1.5">
            <Bell size={14} className="text-white" />
            <span className="text-xs font-bold text-white">{unreadCount} new</span>
          </div>
        )}
      </div>

      {/* ── Notifications ── */}
      {notifications.filter((n) => !n.is_read).slice(0, 2).map((n) => (
        <div key={n.id}
             className={`rounded-xl p-4 flex items-start gap-3 border ${
               n.type === 'success' ? 'bg-green-50 border-green-200' :
               n.type === 'warning' ? 'bg-yellow-50 border-yellow-200' :
               'bg-blue-50 border-blue-200'
             }`}>
          <Bell size={16} className={
            n.type === 'success' ? 'text-green-600' :
            n.type === 'warning' ? 'text-yellow-600' : 'text-blue-600'
          } />
          <div>
            <p className={`text-sm font-semibold ${
              n.type === 'success' ? 'text-green-800' :
              n.type === 'warning' ? 'text-yellow-800' : 'text-blue-800'
            }`}>{n.title}</p>
            <p className={`text-xs mt-0.5 ${
              n.type === 'success' ? 'text-green-700' :
              n.type === 'warning' ? 'text-yellow-700' : 'text-blue-700'
            }`}>{n.message}</p>
          </div>
        </div>
      ))}

      {/* ── Stats row ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="section-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Enrolled Courses</p>
          <p className="text-3xl font-bold" style={{ color: '#1d4ed8' }}>{courses.length}</p>
        </div>
        <div className="section-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Avg Attendance</p>
          <p className="text-3xl font-bold"
             style={{ color: avgAttendance >= 75 ? '#16a34a' : '#dc2626' }}>
            {avgAttendance}%
          </p>
        </div>
        <div className="section-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Fees Outstanding</p>
          <p className="text-2xl font-bold"
             style={{ color: outstandingBalance > 0 ? '#d97706' : '#16a34a' }}>
            {outstandingBalance > 0 ? outstandingBalance.toLocaleString() : 'All Clear'}
          </p>
        </div>
        <div className="section-card">
          <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Year of Study</p>
          <p className="text-3xl font-bold" style={{ color: '#152b47' }}>
            Year {(profile?.year_of_study as number) || 1}
          </p>
        </div>
      </div>

      {/* ── My Classes ── */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-header mb-0"><BookOpen size={20} /> My Classes</h3>
          <button onClick={() => navigate('/my-courses')}
            className="text-xs font-medium flex items-center gap-1 hover:underline"
            style={{ color: '#1d4ed8' }}>
            View all <ArrowRight size={12} />
          </button>
        </div>
        <div className="flex gap-3 mb-4 flex-wrap">
          <button onClick={() => navigate('/available-courses')} className="btn-primary flex-1 min-w-[150px] py-3">
            <Search size={15} /> View Available Classes
          </button>
          <button onClick={() => navigate('/my-courses')} className="btn-navy flex-1 min-w-[150px] py-3">
            <Clock size={15} /> Recent Classes
          </button>
        </div>

        {/* Recently accessed courses */}
        {recentCourses.length > 0 && (
          <div className="space-y-2 mt-2">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
              Recently Accessed
            </p>
            {recentCourses.map((c) => {
              const attRow = attendance.find((a) => a.code === c.code);
              const gradeData = courseGrades[c.code];
              const pct = gradeData?.max ? (gradeData.total / gradeData.max) * 100 : 0;
              const { g, color } = getGrade(pct);
              const attPct = attRow ? parseFloat(attRow.attendance_percentage) : 0;

              return (
                <div key={c.id}
                     onClick={() => navigate(`/my-courses/${c.id}`)}
                     className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 cursor-pointer transition-all group">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs text-white flex-shrink-0"
                       style={{ background: '#1d4ed8' }}>
                    {c.code.substring(0, 3)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-primary-700">
                      {c.title}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {c.code} &nbsp;·&nbsp; {c.semester_name || 'Semester 1'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {gradeData?.max > 0 && (
                      <div className="text-center">
                        <span className="text-xs font-bold" style={{ color }}>
                          {gradeData.total.toFixed(1)}
                        </span>
                        <p className="text-xs text-gray-400">{g}</p>
                      </div>
                    )}
                    {attPct > 0 && (
                      <div className="text-center">
                        <span className="text-xs font-bold"
                              style={{ color: attPct >= 75 ? '#16a34a' : '#dc2626' }}>
                          {attPct}%
                        </span>
                        <p className="text-xs text-gray-400">Att.</p>
                      </div>
                    )}
                    <ArrowRight size={14} className="text-gray-200 group-hover:text-primary-500" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Grades summary ── */}
      {Object.keys(courseGrades).length > 0 && (
        <div className="section-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-header mb-0"><BarChart2 size={20} /> Current Grades</h3>
            <button onClick={() => navigate('/marks')}
              className="text-xs font-medium flex items-center gap-1 hover:underline"
              style={{ color: '#1d4ed8' }}>
              View marksheet <ArrowRight size={12} />
            </button>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Lecturer</th>
                  <th className="text-right">Score</th>
                  <th className="text-right">Total</th>
                  <th className="text-center">Grade</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => {
                  const gd = courseGrades[c.code];
                  if (!gd) return null;
                  const pct = gd.max ? (gd.total / gd.max) * 100 : 0;
                  const { g, color } = getGrade(pct);
                  // Get lecturer from marks
                  const markRow = marks.find((m) => m.code === c.code && m.lecturer_first);
                  const lecturerName = markRow
                    ? `${markRow.lecturer_first} ${markRow.lecturer_last}`
                    : 'Mrs. Marceline Uwiragiye';
                  return (
                    <tr key={c.code} className="cursor-pointer"
                        onClick={() => navigate('/marks')}>
                      <td>
                        <span className="font-mono text-xs text-primary-700 font-bold mr-2">{c.code}</span>
                        <span className="text-gray-700">{c.title}</span>
                      </td>
                      <td className="text-xs text-gray-500 flex items-center gap-1">
                        <User size={11} /> {lecturerName}
                      </td>
                      <td className="text-right font-semibold">{gd.total.toFixed(2)}</td>
                      <td className="text-right text-gray-400">{gd.max}</td>
                      <td className="text-center">
                        <span className="text-sm font-bold px-2 py-0.5 rounded-full text-white text-xs"
                              style={{ background: color }}>
                          {g}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Attendance summary ── */}
      {attendance.length > 0 && (
        <div className="section-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-header mb-0"><GraduationCap size={20} /> Attendance</h3>
            <button onClick={() => navigate('/attendance')}
              className="text-xs font-medium flex items-center gap-1 hover:underline"
              style={{ color: '#1d4ed8' }}>
              Full report <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {attendance.map((a) => {
              const pct = parseFloat(a.attendance_percentage || '0');
              const color = pct >= 75 ? '#16a34a' : pct >= 60 ? '#d97706' : '#dc2626';
              return (
                <div key={a.code}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-primary-700">{a.code}</span>
                      <span className="text-xs text-gray-600 truncate max-w-[180px]">{a.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">
                        {a.present_count}/{a.total_sessions}
                      </span>
                      <span className="text-sm font-bold" style={{ color }}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all"
                         style={{ width: `${pct}%`, background: color }} />
                  </div>
                  {pct < 75 && (
                    <p className="text-xs text-red-500 mt-0.5">
                      ⚠ Below minimum (75%)
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Payments ── */}
      <div className="section-card">
        <h3 className="section-header"><CreditCard size={20} /> Payments &amp; Installments</h3>
        <div className="flex gap-3 flex-wrap mb-4">
          <button onClick={() => navigate('/pay-fees')} className="btn-primary flex-1 min-w-[130px] py-3">
            <CreditCard size={15} /> Pay Tuition
          </button>
          <button onClick={() => navigate('/invoices')} className="btn-navy flex-1 min-w-[130px] py-3">
            <FileText size={15} /> Installments
          </button>
          <button onClick={() => navigate('/payment-reports')} className="btn-outline flex-1 min-w-[130px] py-3">
            <Clock size={15} /> Payment History
          </button>
        </div>
        {outstandingBalance > 0 && (
          <div className="flex items-center justify-between p-3 rounded-xl bg-yellow-50 border border-yellow-200">
            <div className="flex items-center gap-2">
              <AlertCircle size={16} className="text-yellow-600" />
              <span className="text-sm font-medium text-yellow-800">Tuition Fee Due</span>
            </div>
            <span className="text-sm font-bold text-yellow-700">
              {outstandingBalance.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* ── Reports ── */}
      <div className="section-card">
        <h3 className="section-header"><Download size={20} /> Reports &amp; Documents</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-gray-100 rounded-xl p-4 text-center hover:border-primary-200 hover:bg-blue-50 transition-colors cursor-pointer"
               onClick={() => navigate('/marks')}>
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-3">
              <BarChart2 size={24} className="text-primary-700" />
            </div>
            <p className="text-sm font-semibold text-gray-900 mb-3">Consolidated Marksheet</p>
            <button className="btn-primary w-full py-2 text-xs">
              <Download size={12} /> Download
            </button>
          </div>
          <div className="border border-gray-100 rounded-xl p-4 text-center hover:border-primary-200 hover:bg-blue-50 transition-colors cursor-pointer"
               onClick={() => navigate('/payment-reports')}>
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-3">
              <Receipt size={24} className="text-primary-700" />
            </div>
            <p className="text-sm font-semibold text-gray-900 mb-3">Payments Report</p>
            <button className="btn-primary w-full py-2 text-xs">
              <Download size={12} /> Download
            </button>
          </div>
        </div>
      </div>

      {/* ── Requests ── */}
      <div className="section-card">
        <h3 className="section-header"><MessageSquare size={20} /> Requests</h3>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => navigate('/requests')} className="btn-navy flex-1 min-w-[130px] py-3">
            <MessageSquare size={15} /> + New Request
          </button>
          <button onClick={() => navigate('/requests')}
            className="flex-1 min-w-[130px] py-3 rounded-full font-semibold text-white flex items-center justify-center gap-2"
            style={{ background: '#dc2626' }}>
            <FileText size={15} /> Academic Appeal
          </button>
        </div>
      </div>

      {/* ── Registered Courses ── */}
      {courses.length > 0 && (
        <div className="section-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-header mb-0"><GraduationCap size={20} /> Registered Courses</h3>
            <span className="text-xs text-gray-400">{courses.length} courses</span>
          </div>
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Credits</th>
                  <th>Semester</th>
                  <th>Attendance</th>
                  <th>Grade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => {
                  const attRow = attendance.find((a) => a.code === c.code);
                  const gd = courseGrades[c.code];
                  const pct = gd?.max ? (gd.total / gd.max) * 100 : 0;
                  const { g, color } = getGrade(pct);
                  const attPct = attRow ? parseFloat(attRow.attendance_percentage) : null;
                  return (
                    <tr key={c.id} className="cursor-pointer"
                        onClick={() => navigate(`/my-courses/${c.id}`)}>
                      <td className="font-mono font-bold text-primary-700">{c.code}</td>
                      <td className="font-medium text-gray-900">{c.title}</td>
                      <td className="text-center">{c.credit_units}</td>
                      <td className="text-xs text-gray-400">{c.semester_name || 'Sem 1'}</td>
                      <td>
                        {attPct !== null ? (
                          <span className="text-xs font-bold"
                                style={{ color: attPct >= 75 ? '#16a34a' : '#dc2626' }}>
                            {attPct}%
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        {gd?.max > 0 ? (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white"
                                style={{ background: color }}>
                            {g}
                          </span>
                        ) : '—'}
                      </td>
                      <td><span className="badge badge-blue">Registered</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
