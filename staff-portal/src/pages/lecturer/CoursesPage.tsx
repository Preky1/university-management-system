import { useQuery } from '@tanstack/react-query';
import { BookOpen, Users, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface Course {
  id: string; code: string; title: string; credit_units: number;
  semester_name: string; department_name: string; student_count: number;
}

export default function CoursesPage() {
  const navigate = useNavigate();
  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['lecturer-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BookOpen size={22} className="text-blue-600" /> My Courses
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Courses assigned to you this semester</p>
      </div>

      {courses.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No courses assigned yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {courses.map((c) => (
            <div key={c.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{c.code}</span>
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Users size={12} /> {c.student_count || 0} students
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{c.title}</h3>
              <p className="text-xs text-gray-400">{c.department_name} • {c.credit_units} credits</p>
              <p className="text-xs text-gray-400">{c.semester_name}</p>
              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => navigate(`/attendance?course=${c.id}`)}
                  className="btn-primary text-xs py-1.5 flex-1"
                >
                  Attendance
                </button>
                <button
                  onClick={() => navigate(`/marks-entry?course=${c.id}`)}
                  className="btn-secondary text-xs py-1.5 flex-1"
                >
                  Enter Marks
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
