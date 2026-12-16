import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Users, Award } from 'lucide-react';
import api from '../../services/api';

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: () => api.get(`/courses/${id}`).then((r) => r.data.data),
    enabled: !!id,
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;
  if (!data) return <div className="card text-center py-12 text-gray-400">Course not found</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back
      </button>

      <div className="card">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{data.code}</span>
            <h1 className="text-xl font-bold text-gray-900 mt-2">{data.title}</h1>
            <p className="text-sm text-gray-500 mt-1">{data.department_name} • {data.credit_units} credit units</p>
          </div>
          <span className="badge badge-green">{data.status}</span>
        </div>
        {data.description && (
          <p className="text-sm text-gray-600 mt-4 leading-relaxed">{data.description}</p>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {/* Lecturers */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Users size={16} className="text-blue-600" /> Assigned Lecturers
          </h3>
          {data.lecturers?.length === 0 ? (
            <p className="text-sm text-gray-400">No lecturer assigned</p>
          ) : (
            data.lecturers?.map((l: Record<string, unknown>) => (
              <div key={l.lecturer_id as string} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-700">
                  {String(l.last_name ?? '?')[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{l.first_name as string} {l.last_name as string}</p>
                  <p className="text-xs text-gray-400">{l.staff_id as string}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Assessment components */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Award size={16} className="text-blue-600" /> Assessment
          </h3>
          {data.components?.length === 0 ? (
            <p className="text-sm text-gray-400">No components configured</p>
          ) : (
            <div className="space-y-1.5">
              {data.components?.map((c: Record<string, unknown>) => (
                <div key={c.id as string} className="flex justify-between text-sm">
                  <span className="text-gray-600">{c.name as string}</span>
                  <span className="font-medium text-gray-900">{c.max_marks as string} marks</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/marks')} className="btn-primary">View my marks</button>
        <button onClick={() => navigate('/attendance')} className="btn-secondary">View attendance</button>
      </div>
    </div>
  );
}
