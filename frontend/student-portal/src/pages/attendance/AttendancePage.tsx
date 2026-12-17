import { useQuery } from '@tanstack/react-query';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../../services/api';

interface AttendanceRow {
  code: string; title: string; total_sessions: number;
  present_count: number; late_count: number; absent_count: number;
  attendance_percentage: string;
}

export default function AttendancePage() {
  const { data: attendance = [], isLoading } = useQuery<AttendanceRow[]>({
    queryKey: ['my-attendance'],
    queryFn: () => api.get('/attendance/student/me').then((r) => r.data.data),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="announce-banner">
        <h1 className="text-xl font-bold text-white">Attendance</h1>
        <p className="text-blue-100 text-sm mt-0.5">Session history, totals and percentages</p>
      </div>

      {attendance.some((a) => parseFloat(a.attendance_percentage) < 75) && (
        <div className="rounded-xl p-4 flex items-start gap-3"
             style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)' }}>
          <AlertCircle size={18} className="text-red-400 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-400">Low attendance warning</p>
            <p className="text-xs text-red-300 mt-0.5">Some courses are below 75% minimum. Contact your lecturer.</p>
          </div>
        </div>
      )}

      {attendance.length === 0 ? (
        <div className="section-card text-center py-12">
          <p className="text-gray-500">No attendance records found.</p>
        </div>
      ) : (
        <div className="section-card overflow-x-auto p-0">
          <table className="data-table">
            <thead>
              <tr>
                <th>Course Code</th>
                <th>Course Name</th>
                <th className="text-center">Total</th>
                <th className="text-center">Present</th>
                <th className="text-center">Late</th>
                <th className="text-center">Absent</th>
                <th className="text-center">%</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((row) => {
                const pct = parseFloat(row.attendance_percentage || '0');
                const color = pct >= 75 ? '#22c55e' : pct >= 60 ? '#f59e0b' : '#ef4444';
                return (
                  <tr key={row.code}>
                    <td className="font-mono text-blue-400 font-semibold">{row.code}</td>
                    <td className="text-gray-200">{row.title}</td>
                    <td className="text-center">{row.total_sessions}</td>
                    <td className="text-center">
                      <span className="flex items-center justify-center gap-1 text-green-400">
                        <CheckCircle size={12} /> {row.present_count}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className="flex items-center justify-center gap-1 text-yellow-400">
                        <Clock size={12} /> {row.late_count}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className="flex items-center justify-center gap-1 text-red-400">
                        <XCircle size={12} /> {row.absent_count}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className="font-bold text-sm" style={{ color }}>{pct}%</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
