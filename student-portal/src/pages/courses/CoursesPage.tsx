import { useQuery } from '@tanstack/react-query';
import { BookOpen, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface Course {
  id: string; code: string; title: string; credit_units: number;
  semester_name: string; department_name: string; enrollment_status: string;
}

export default function CoursesPage() {
  const navigate = useNavigate();
  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['my-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BookOpen size={22} className="text-blue-600" /> My Courses
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Your officially enrolled courses</p>
      </div>

      {courses.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No courses enrolled yet</p>
          <button onClick={() => navigate('/available-courses')} className="btn-primary mt-4">
            Browse available courses
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {courses.map((c) => (
            <button key={c.id} onClick={() => navigate(`/my-courses/${c.id}`)}
              className="card text-left hover:shadow-md transition-shadow flex items-start justify-between group">
              <div>
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{c.code}</span>
                <h3 className="font-semibold text-gray-900 mt-2 group-hover:text-blue-700 transition-colors">{c.title}</h3>
                <p className="text-xs text-gray-400 mt-1">{c.department_name}</p>
                <p className="text-xs text-gray-400">{c.semester_name} • {c.credit_units} credits</p>
              </div>
              <ArrowRight size={16} className="text-gray-300 group-hover:text-blue-500 mt-1 flex-shrink-0 transition-colors" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
