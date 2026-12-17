import { useQuery } from '@tanstack/react-query';
import {
  BookOpen, Clock, FileText, CreditCard, Receipt,
  MessageSquare, Download, GraduationCap, AlertCircle,
  Search, BarChart2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../store/authStore';
import api from '../../services/api';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const profile = user?.profile as Record<string, unknown> | null;
  const firstName = (profile?.first_name as string) || user?.username || 'Student';

  const { data: courses = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ['my-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  const { data: attendance = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ['my-attendance'],
    queryFn: () => api.get('/attendance/student/me').then((r) => r.data.data),
  });

  const { data: invoices = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ['my-invoices'],
    queryFn: () => api.get('/finance/invoices').then((r) => r.data.data),
  });

  const avgAttendance = attendance.length
    ? Math.round(
        attendance.reduce((s, c) => s + parseFloat((c.attendance_percentage as string) || '0'), 0) /
          attendance.length
      )
    : 0;

  const outstandingBalance = invoices
    .filter((i) => i.status !== 'paid')
    .reduce((s, i) => s + parseFloat((i.balance as string) || '0'), 0);

  return (
    <div className="max-w-5xl mx-auto space-y-5">

      {/* ── Welcome banner — YOUR navy→blue gradient ── */}
      <div className="announce-banner">
        <h2 className="text-xl font-bold text-white mb-1">
          Welcome Back {firstName} 👋
        </h2>
        <p className="text-blue-100 text-sm">
          {courses.length > 0
            ? `You are enrolled in ${courses.length} course${courses.length !== 1 ? 's' : ''} this semester.`
            : 'Start by enrolling in your courses for this semester.'}
        </p>
      </div>

      {/* ── Stats row — white cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Enrolled Courses', value: courses.length,            color: '#1d4ed8' },
          { label: 'Avg Attendance',   value: `${avgAttendance}%`,       color: avgAttendance >= 75 ? '#16a34a' : '#dc2626' },
          { label: 'Outstanding Fees', value: outstandingBalance > 0 ? outstandingBalance.toLocaleString() : 'All Clear', color: outstandingBalance > 0 ? '#d97706' : '#16a34a' },
          { label: 'Year of Study',    value: `Year ${(profile?.year_of_study as number) || 1}`, color: '#152b47' },
        ].map((s) => (
          <div key={s.label} className="section-card">
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{s.label}</p>
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── My Classes ── */}
      <div className="section-card">
        <h3 className="section-header">
          <BookOpen size={20} /> My Classes
        </h3>
        <div className="flex gap-3 mb-4 flex-wrap">
          <button onClick={() => navigate('/available-courses')}
            className="btn-primary flex-1 min-w-[150px] py-3">
            <Search size={15} /> View Available Classes
          </button>
          <button onClick={() => navigate('/my-courses')}
            className="btn-navy flex-1 min-w-[150px] py-3">
            <Clock size={15} /> Recent Classes
          </button>
        </div>

        {courses.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Credits</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {courses.slice(0, 5).map((c) => (
                  <tr key={c.id as string} className="cursor-pointer"
                      onClick={() => navigate(`/my-courses/${c.id}`)}>
                    <td className="font-mono font-semibold text-primary-700">{c.code as string}</td>
                    <td>{c.title as string}</td>
                    <td>{c.credit_units as number}</td>
                    <td><span className="badge badge-blue">Registered</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Payments & Installments ── */}
      <div className="section-card">
        <h3 className="section-header">
          <CreditCard size={20} /> Payments &amp; Installments
        </h3>
        <div className="flex gap-3 flex-wrap mb-4">
          <button onClick={() => navigate('/pay-fees')}
            className="btn-primary flex-1 min-w-[130px] py-3">
            <CreditCard size={15} /> Pay Tuition
          </button>
          <button onClick={() => navigate('/invoices')}
            className="btn-navy flex-1 min-w-[130px] py-3">
            <FileText size={15} /> Installments
          </button>
          <button onClick={() => navigate('/payment-reports')}
            className="btn-outline flex-1 min-w-[130px] py-3">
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

      {/* ── Reports & Documents ── */}
      <div className="section-card">
        <h3 className="section-header">
          <Download size={20} /> Reports &amp; Documents
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="border border-gray-100 rounded-xl p-4 text-center hover:border-primary-200 hover:bg-primary-50 transition-colors cursor-pointer"
               onClick={() => navigate('/marks')}>
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mx-auto mb-3">
              <BarChart2 size={24} className="text-primary-700" />
            </div>
            <p className="text-sm font-semibold text-gray-900 mb-3">Consolidated Marksheet</p>
            <button className="btn-primary w-full py-2 text-xs">
              <Download size={12} /> Download
            </button>
          </div>
          <div className="border border-gray-100 rounded-xl p-4 text-center hover:border-primary-200 hover:bg-primary-50 transition-colors cursor-pointer"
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
        <h3 className="section-header">
          <MessageSquare size={20} /> Requests
        </h3>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => navigate('/requests')}
            className="btn-navy flex-1 min-w-[130px] py-3">
            <MessageSquare size={15} /> + New Request
          </button>
          <button onClick={() => navigate('/requests')}
            className="flex-1 min-w-[130px] py-3 rounded-full font-semibold text-white flex items-center justify-center gap-2 transition-all"
            style={{ background: '#dc2626' }}>
            <FileText size={15} /> Academic Appeal
          </button>
        </div>
      </div>

      {/* ── Registered Courses full table ── */}
      {courses.length > 0 && (
        <div className="section-card">
          <h3 className="section-header">
            <GraduationCap size={20} /> Registered Courses
          </h3>
          <div className="overflow-x-auto rounded-xl border border-gray-100">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Name</th>
                  <th>Credits</th>
                  <th>Semester</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id as string} className="cursor-pointer"
                      onClick={() => navigate(`/my-courses/${c.id}`)}>
                    <td className="font-mono font-semibold text-primary-700">{c.code as string}</td>
                    <td className="text-gray-800">{c.title as string}</td>
                    <td>{c.credit_units as number}</td>
                    <td className="text-gray-500 text-xs">{(c.semester_name as string) || '—'}</td>
                    <td><span className="badge badge-blue">Registered</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
