import { useQuery } from '@tanstack/react-query';
import { BookOpen, ArrowRight, Users, Award, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface Course {
  id: string; code: string; title: string; credit_units: number;
  semester_name: string; department_name: string; enrollment_status: string;
  enrollment_count?: number;
}

export default function CoursesPage() {
  const navigate = useNavigate();

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['my-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Banner */}
      <div className="announce-banner">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <BookOpen size={22} /> My Courses
        </h1>
        <p className="text-blue-100 text-sm mt-0.5">
          Your officially enrolled courses this semester — {courses.length} course{courses.length !== 1 ? 's' : ''}
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="section-card text-center py-16">
          <BookOpen size={52} className="text-gray-200 mx-auto mb-4" />
          <p className="text-gray-500 font-medium text-lg mb-1">No courses enrolled yet</p>
          <p className="text-gray-400 text-sm mb-6">Browse available courses and request enrollment</p>
          <button onClick={() => navigate('/available-courses')} className="btn-primary mx-auto">
            Browse Available Courses
          </button>
        </div>
      ) : (
        <>
          {/* Course table */}
          <div className="section-card overflow-x-auto p-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th className="text-center">Credits</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr
                    key={c.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/my-courses/${c.id}`)}
                  >
                    <td className="font-mono font-bold text-primary-700">{c.code}</td>
                    <td className="font-medium text-gray-900">{c.title}</td>
                    <td className="text-gray-500 text-xs">{c.department_name || '—'}</td>
                    <td className="text-gray-500 text-xs">{c.semester_name || '—'}</td>
                    <td className="text-center">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full">
                        <Award size={11} /> {c.credit_units}
                      </span>
                    </td>
                    <td><span className="badge badge-blue">Enrolled</span></td>
                    <td>
                      <ArrowRight size={15} className="text-gray-300 group-hover:text-primary-500" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Course cards grid */}
          <div>
            <h3 className="section-header"><Clock size={18} /> Recently Accessed</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.slice(0, 6).map((c) => (
                <div
                  key={c.id}
                  onClick={() => navigate(`/my-courses/${c.id}`)}
                  className="section-card cursor-pointer hover:border-primary-200 hover:shadow-md transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs font-bold bg-primary-100 text-primary-700 px-2 py-1 rounded font-mono">
                      {c.code}
                    </span>
                    <ArrowRight size={16} className="text-gray-200 group-hover:text-primary-500 transition-colors" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-2 group-hover:text-primary-700 transition-colors">
                    {c.title}
                  </h3>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs text-gray-400">{c.semester_name || 'Current Semester'}</span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Award size={11} /> {c.credit_units} credits
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
