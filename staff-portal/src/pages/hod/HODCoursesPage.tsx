import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Plus, Users, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Course { id: string; code: string; title: string; enrollment_count: number; semester_name: string; status: string; }

export default function HODCoursesPage() {
  const qc = useQueryClient();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ code: '', title: '', description: '', credit_units: '3', department_id: '', semester_id: '', academic_year_id: '', year_of_study: '1' });

  const { data: courses = [], isLoading } = useQuery<Course[]>({
    queryKey: ['hod-courses'],
    queryFn: () => api.get('/courses').then((r) => r.data.data),
  });

  const createCourse = useMutation({
    mutationFn: () => api.post('/courses', form),
    onSuccess: () => { toast.success('Course created'); qc.invalidateQueries({ queryKey: ['hod-courses'] }); setShowCreate(false); },
    onError: (err: unknown) => toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed'),
  });

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen size={22} className="text-blue-600" /> Department Courses
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">Create and manage courses in your department</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Create Course
        </button>
      </div>

      {showCreate && (
        <div className="card border-2 border-blue-100 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">New Course</h3>
            <button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-gray-600"><X size={18} /></button>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Course Code *</label>
              <input className="input-field" placeholder="e.g. BCS101410" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Credit Units</label>
              <input type="number" className="input-field" value={form.credit_units} onChange={(e) => setForm({ ...form, credit_units: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Course Title *</label>
              <input className="input-field" placeholder="e.g. Business Communication Skills" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
              <textarea rows={2} className="input-field" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded">
            Note: semester_id, academic_year_id and department_id must be set via the Admin Portal first. Enter them as UUIDs if available.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
            <button onClick={() => createCourse.mutate()} disabled={!form.code || !form.title || createCourse.isPending} className="btn-primary flex items-center gap-2">
              {createCourse.isPending ? <Loader2 size={14} className="animate-spin" /> : null} Create
            </button>
          </div>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Code', 'Title', 'Semester', 'Students', 'Status', 'Actions'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {courses.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-mono font-semibold text-blue-600 text-xs">{c.code}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{c.title}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{c.semester_name || '—'}</td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-1 text-xs text-gray-600">
                    <Users size={12} /> {c.enrollment_count || 0}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`badge ${c.status === 'active' ? 'badge-green' : 'badge-gray'}`}>{c.status}</span>
                </td>
                <td className="px-4 py-3">
                  <button className="text-xs text-blue-600 hover:underline">Assign Lecturer</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {courses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-400">No courses found. Create the first one.</p>
          </div>
        )}
      </div>
    </div>
  );
}
