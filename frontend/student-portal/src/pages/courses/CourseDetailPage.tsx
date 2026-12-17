import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Users, Award, Calendar, User, FileText } from 'lucide-react';
import api from '../../services/api';

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: () => api.get(`/courses/${id}`).then((r) => r.data.data),
    enabled: !!id,
  });

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700" />
    </div>
  );

  if (!data) return (
    <div className="section-card text-center py-12 text-gray-400">Course not found</div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-700 transition-colors"
      >
        <ArrowLeft size={16} /> Back to My Courses
      </button>

      {/* Course header card */}
      <div className="announce-banner">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-bold bg-white/20 text-white px-2 py-1 rounded font-mono">
              {data.code}
            </span>
            <h1 className="text-xl font-bold text-white mt-2">{data.title}</h1>
            <p className="text-blue-100 text-sm mt-1">{data.department_name}</p>
          </div>
          <span className="badge bg-white/20 text-white capitalize">{data.status}</span>
        </div>
        <div className="flex items-center gap-4 mt-4 text-sm text-blue-100">
          <span className="flex items-center gap-1.5"><Award size={14} /> {data.credit_units} credits</span>
          <span className="flex items-center gap-1.5"><Calendar size={14} /> {data.semester_name || 'Current'}</span>
          <span className="flex items-center gap-1.5"><BookOpen size={14} /> {data.academic_year_name || '2024/2025'}</span>
        </div>
      </div>

      {/* Description */}
      {data.description && (
        <div className="section-card">
          <h3 className="section-header"><FileText size={18} /> Course Description</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{data.description}</p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-5">
        {/* Lecturers */}
        <div className="section-card">
          <h3 className="section-header"><User size={18} /> Assigned Lecturers</h3>
          {(!data.lecturers || data.lecturers.length === 0) ? (
            <div className="text-center py-6">
              <User size={32} className="text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No lecturer assigned yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.lecturers.map((l: Record<string, unknown>) => (
                <div key={l.lecturer_id as string} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ background: '#1d4ed8' }}
                  >
                    {String(l.last_name ?? '?')[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {l.first_name as string} {l.last_name as string}
                    </p>
                    <p className="text-xs text-gray-400">{l.staff_id as string}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assessment components */}
        <div className="section-card">
          <h3 className="section-header"><Award size={18} /> Assessment Structure</h3>
          {(!data.components || data.components.length === 0) ? (
            <div className="text-center py-6">
              <Award size={32} className="text-gray-200 mx-auto mb-2" />
              <p className="text-sm text-gray-400">No components configured</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-100">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Component</th>
                    <th className="text-right">Max Marks</th>
                    <th className="text-right">Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {data.components.map((c: Record<string, unknown>) => (
                    <tr key={c.id as string}>
                      <td>{c.name as string}</td>
                      <td className="text-right font-semibold text-primary-700">{c.max_marks as string}</td>
                      <td className="text-right text-gray-500">{c.weight_percent as string}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="section-card">
        <h3 className="section-header"><BookOpen size={18} /> Quick Actions</h3>
        <div className="flex gap-3 flex-wrap">
          <button onClick={() => navigate('/marks')} className="btn-primary flex-1 min-w-[150px] py-3">
            <Award size={15} /> View My Marks
          </button>
          <button onClick={() => navigate('/attendance')} className="btn-navy flex-1 min-w-[150px] py-3">
            <Calendar size={15} /> View Attendance
          </button>
        </div>
      </div>
    </div>
  );
}
