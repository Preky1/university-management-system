import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, BookOpen, Users, Award, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Course {
  id: string; code: string; title: string; credit_units: number;
  semester_name: string; department_name: string; enrollment_count: number;
  description?: string;
}

export default function AvailableCoursesPage() {
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['available-courses'],
    queryFn: () => api.get('/courses?status=active').then((r) => r.data.data),
  });

  const { data: enrolled = [] } = useQuery<{ id: string }[]>({
    queryKey: ['my-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  const enrolledIds = new Set(enrolled.map((e) => e.id));

  const requestEnrollment = useMutation({
    mutationFn: (courseId: string) =>
      api.post('/requests', {
        request_type: 'course_enrollment',
        subject: 'Course Enrollment Request',
        description: `I request enrollment into course ID: ${courseId}`,
        assigned_office: 'Academic Office',
      }),
    onSuccess: () => {
      toast.success('Enrollment request submitted to HOD');
      qc.invalidateQueries({ queryKey: ['my-courses'] });
    },
    onError: () => toast.error('Failed to submit request'),
  });

  const filtered = courses.filter((c) =>
    c.code.toLowerCase().includes(search.toLowerCase()) ||
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    (c.department_name || '').toLowerCase().includes(search.toLowerCase())
  );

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
          <Search size={22} /> Available Courses
        </h1>
        <p className="text-blue-100 text-sm mt-0.5">
          Search and request enrollment into courses — {courses.length} available
        </p>
      </div>

      {/* Search bar */}
      <div className="section-card">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by course code, title or department..."
            className="input-field pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {search && (
          <p className="text-xs text-gray-400 mt-2">
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} for "{search}"
          </p>
        )}
      </div>

      {/* Courses table */}
      {filtered.length === 0 ? (
        <div className="section-card text-center py-12">
          <BookOpen size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No courses found{search ? ` for "${search}"` : ''}</p>
        </div>
      ) : (
        <>
          {/* Table view */}
          <div className="section-card overflow-x-auto p-0">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Course Code</th>
                  <th>Course Title</th>
                  <th>Department</th>
                  <th>Semester</th>
                  <th className="text-center">Credits</th>
                  <th className="text-center">Enrolled</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const isEnrolled = enrolledIds.has(c.id);
                  return (
                    <tr key={c.id}>
                      <td className="font-mono font-bold text-primary-700">{c.code}</td>
                      <td className="font-medium text-gray-900">{c.title}</td>
                      <td className="text-gray-500 text-xs">{c.department_name || '—'}</td>
                      <td className="text-gray-500 text-xs">{c.semester_name || '—'}</td>
                      <td className="text-center">
                        <span className="text-xs font-semibold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-full">
                          {c.credit_units}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className="flex items-center justify-center gap-1 text-xs text-gray-500">
                          <Users size={11} /> {c.enrollment_count || 0}
                        </span>
                      </td>
                      <td>
                        {isEnrolled ? (
                          <span className="badge badge-green flex items-center gap-1">
                            <CheckCircle size={10} /> Enrolled
                          </span>
                        ) : (
                          <button
                            onClick={() => requestEnrollment.mutate(c.id)}
                            disabled={requestEnrollment.isPending}
                            className="btn-primary text-xs py-1.5 px-3"
                          >
                            {requestEnrollment.isPending ? <Loader2 size={11} className="animate-spin" /> : null}
                            Request
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Card grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.slice(0, 9).map((c) => {
              const isEnrolled = enrolledIds.has(c.id);
              return (
                <div key={c.id} className="section-card hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-xs font-bold bg-primary-100 text-primary-700 px-2 py-0.5 rounded font-mono">
                      {c.code}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Users size={11} /> {c.enrollment_count || 0}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm mb-1">{c.title}</h3>
                  <p className="text-xs text-gray-400 mb-1">{c.department_name || '—'}</p>
                  <p className="text-xs text-gray-400 mb-4">
                    {c.semester_name || 'Current Semester'} •
                    <span className="ml-1 inline-flex items-center gap-0.5">
                      <Award size={10} /> {c.credit_units} credits
                    </span>
                  </p>
                  {isEnrolled ? (
                    <span className="badge badge-green w-full justify-center py-1.5">
                      <CheckCircle size={12} /> Already Enrolled
                    </span>
                  ) : (
                    <button
                      onClick={() => requestEnrollment.mutate(c.id)}
                      disabled={requestEnrollment.isPending}
                      className="btn-primary w-full py-2 text-xs"
                    >
                      {requestEnrollment.isPending ? <Loader2 size={12} className="animate-spin" /> : null}
                      Request Enrollment
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
