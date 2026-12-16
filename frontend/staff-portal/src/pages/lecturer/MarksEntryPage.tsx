import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BarChart2, Save, Send, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

interface Course { id: string; code: string; title: string; }
interface MarkRow {
  registration_number: string; first_name: string; last_name: string;
  component: string; max_marks: string; marks_obtained: string | null;
  component_id?: string; student_id?: string;
}

export default function MarksEntryPage() {
  const qc = useQueryClient();
  const [selectedCourse, setSelectedCourse] = useState('');
  const [localMarks, setLocalMarks] = useState<Record<string, Record<string, string>>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ['lecturer-courses'],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
  });

  const { data: marksData = [], isLoading } = useQuery<MarkRow[]>({
    queryKey: ['course-marks', selectedCourse],
    queryFn: () => api.get(`/marks/course/${selectedCourse}`).then((r) => r.data.data),
    enabled: !!selectedCourse,
  });

  // Group by student
  const students: Record<string, { name: string; components: MarkRow[] }> = {};
  marksData.forEach((row) => {
    const key = row.registration_number;
    if (!students[key]) students[key] = { name: `${row.first_name} ${row.last_name}`, components: [] };
    students[key].components.push(row);
  });

  // Unique components
  const components = Array.from(new Set(marksData.map((r) => r.component)));

  const handleMarkChange = (reg: string, component: string, value: string) => {
    setLocalMarks((prev) => ({ ...prev, [reg]: { ...(prev[reg] || {}), [component]: value } }));
  };

  const saveMark = useMutation({
    mutationFn: (payload: { student_id: string; course_id: string; component_id: string; marks_obtained: string; }) =>
      api.post('/marks', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['course-marks', selectedCourse] });
      setSaving(null);
    },
    onError: () => { toast.error('Failed to save mark'); setSaving(null); },
  });

  const submitGradeSheet = useMutation({
    mutationFn: () => api.post(`/marks/grade-sheet/${selectedCourse}/submit`, {}),
    onSuccess: () => toast.success('Grade sheet submitted to HOD'),
    onError: () => toast.error('Submission failed'),
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BarChart2 size={22} className="text-blue-600" /> Marks Entry
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Record assessment marks for your courses</p>
      </div>

      <div className="flex items-center gap-4">
        <select className="input-field max-w-sm" value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
          <option value="">— Select a course —</option>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.title}</option>)}
        </select>
        {selectedCourse && (
          <button onClick={() => submitGradeSheet.mutate()} disabled={submitGradeSheet.isPending}
            className="btn-primary flex items-center gap-2">
            {submitGradeSheet.isPending ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
            Submit to HOD
          </button>
        )}
      </div>

      {selectedCourse && isLoading && (
        <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>
      )}

      {selectedCourse && !isLoading && Object.keys(students).length > 0 && (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Student</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Reg. No.</th>
                {components.map((c) => (
                  <th key={c} className="px-4 py-3 text-center text-xs font-semibold text-gray-500 min-w-[90px]">{c}</th>
                ))}
                <th className="px-4 py-3 text-xs font-semibold text-gray-500">Save</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {Object.entries(students).map(([reg, { name, components: comps }]) => (
                <tr key={reg} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium text-gray-900">{name}</td>
                  <td className="px-4 py-2 text-xs text-gray-500 font-mono">{reg}</td>
                  {components.map((compName) => {
                    const comp = comps.find((c) => c.component === compName);
                    const local = localMarks[reg]?.[compName];
                    const val = local !== undefined ? local : (comp?.marks_obtained || '');
                    return (
                      <td key={compName} className="px-2 py-2">
                        <input
                          type="number"
                          min="0"
                          max={comp?.max_marks || '100'}
                          step="0.5"
                          className="w-20 border border-gray-200 rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-1 focus:ring-blue-500"
                          value={val}
                          onChange={(e) => handleMarkChange(reg, compName, e.target.value)}
                          placeholder={`/${comp?.max_marks}`}
                        />
                      </td>
                    );
                  })}
                  <td className="px-4 py-2">
                    <button
                      onClick={() => {
                        const entries = Object.entries(localMarks[reg] || {});
                        entries.forEach(([compName, mark]) => {
                          const comp = comps.find((c) => c.component === compName);
                          if (comp && comp.component_id && comp.student_id) {
                            saveMark.mutate({ student_id: comp.student_id, course_id: selectedCourse, component_id: comp.component_id, marks_obtained: mark });
                          }
                        });
                      }}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded"
                      title="Save"
                    >
                      <Save size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedCourse && !isLoading && Object.keys(students).length === 0 && (
        <div className="card text-center py-12">
          <BarChart2 size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No students enrolled or no components configured for this course.</p>
        </div>
      )}
    </div>
  );
}
