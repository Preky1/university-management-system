import { useQuery } from '@tanstack/react-query';
import { Calendar, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../../services/api';

interface AttendanceRow {
  code: string;
  title: string;
  total_sessions: number;
  present_count: number;
  late_count: number;
  absent_count: number;
  attendance_percentage: string;
}

export default function AttendancePage() {
  const { data: attendance = [], isLoading } = useQuery<AttendanceRow[]>({
    queryKey: ['my-attendance'],
    queryFn: () => api.get('/attendance/student/me').then((r) => r.data.data),
  });

  const getColor = (pct: number) => {
    if (pct >= 75) return 'bg-green-500';
    if (pct >= 60) return 'bg-yellow-400';
    return 'bg-red-500';
  };

  const getTextColor = (pct: number) => {
    if (pct >= 75) return 'text-green-600';
    if (pct >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Calendar size={22} className="text-blue-600" /> Attendance
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Session history, totals and percentages</p>
      </div>

      {/* Alert: low attendance */}
      {attendance.some((a) => parseFloat(a.attendance_percentage) < 75) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-red-700">Low attendance warning</p>
            <p className="text-xs text-red-600 mt-0.5">
              Some courses are below the 75% minimum requirement. Contact your lecturer.
            </p>
          </div>
        </div>
      )}

      {attendance.length === 0 ? (
        <div className="card text-center py-12">
          <Calendar size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No attendance records found.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {attendance.map((row) => {
            const pct = parseFloat(row.attendance_percentage || '0');
            return (
              <div key={row.code} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{row.code}</span>
                    <h3 className="font-semibold text-gray-900 mt-1">{row.title}</h3>
                  </div>
                  <div className="text-right">
                    <span className={`text-2xl font-bold ${getTextColor(pct)}`}>{pct}%</span>
                    {pct < 75 && (
                      <div className="text-xs text-red-500 mt-0.5">Below minimum</div>
                    )}
                  </div>
                </div>

                {/* Progress */}
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden mb-3">
                  <div
                    className={`h-full rounded-full transition-all ${getColor(pct)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Counts */}
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div>
                    <p className="text-xs text-gray-400">Total</p>
                    <p className="text-sm font-bold text-gray-700">{row.total_sessions}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <CheckCircle size={14} className="text-green-500 mb-0.5" />
                    <p className="text-xs text-gray-400">Present</p>
                    <p className="text-sm font-bold text-green-600">{row.present_count}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <Clock size={14} className="text-yellow-500 mb-0.5" />
                    <p className="text-xs text-gray-400">Late</p>
                    <p className="text-sm font-bold text-yellow-600">{row.late_count}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <XCircle size={14} className="text-red-500 mb-0.5" />
                    <p className="text-xs text-gray-400">Absent</p>
                    <p className="text-sm font-bold text-red-600">{row.absent_count}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
