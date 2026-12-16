import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, BookOpen, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Course {
  id: string; code: string; title: string; credit_units: number;
  semester_name: string; department_name: string; enrollment_count: number;
}

export default function AvailableCoursesPage() {
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['available-courses'],
    queryFn: () => api.get('/courses?status=active').then((r) => r.data.data),
  });

  const { data: enrolled = [] } = useQuery<{ course_id: string }[]>({
    queryKey: ['my-courses-ids'],
    queryFn: () => api.get('/courses/my-courses').then((r) =>
      r.data.data.map((c: Record<string, unknown>) => ({ course_id: c.id }))
    ),
  });

  const enrolledIds = new Set(enrolled.map((e) => e.course_id));

  const requestEnrollment = useMutation({
    mutationFn: (courseId: string) =>
      api.post('/requests', {
        request_type: 'course_enrollment',
        subject: 'Course Enrollment Request',
        description: `I request enrollment into course ID: ${courseId}`,
        assigned_office: 'Academic Office',
      }),
    onSuccess: () => {
      toast.success('Enrollment request submitted');
      qc.invalidateQueries({ queryKey: ['my-courses-ids'] });
    },
    onError: () => toast.error('Failed to submit request'),
  });

  const filtered = courses.filter((c) =>
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.department_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Search size={22} className="text-blue-600" /> Available Courses
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Search and request enrollment into courses</p>
      </div>

      <input
        type="text"
        placeholder="Search by code, title or department..."
        className="input-field"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="grid sm:grid-cols-2 gap-4">
        {filtered.map((c) => {
          const isEnrolled = enrolledIds.has(c.id);
          return (
            <div key={c.id} className="card">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{c.code}</span>
                <span className="text-xs text-gray-400">{c.enrollment_count} enrolled</span>
              </div>
              <h3 className="font-semibold text-gray-900">{c.title}</h3>
              <p className="text-xs text-gray-400 mt-1">{c.department_name}</p>
              <p className="text-xs text-gray-400">{c.semester_name} • {c.credit_units} credits</p>
              <div className="mt-4">
                {isEnrolled ? (
                  <span className="badge badge-green">Enrolled</span>
                ) : (
                  <button
                    onClick={() => requestEnrollment.mutate(c.id)}
                    disabled={requestEnrollment.isPending}
                    className="btn-primary text-xs py-1.5 flex items-center gap-1"
                  >
                    {requestEnrollment.isPending ? <Loader2 size={12} className="animate-spin" /> : null}
                    Request Enrollment
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <BookOpen size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No courses found</p>
        </div>
      )}
    </div>
  );
}
