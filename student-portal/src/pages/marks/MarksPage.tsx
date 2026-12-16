import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart2, X } from 'lucide-react';
import api from '../../services/api';

interface MarkRow {
  code: string;
  title: string;
  credit_units: number;
  component: string;
  max_marks: string;
  weight_percent: string;
  sort_order: number;
  marks_obtained: string | null;
  grade_sheet_status: string;
}

export default function MarksPage() {
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);

  const { data: marks = [], isLoading } = useQuery({
    queryKey: ['my-marks'],
    queryFn: () => api.get('/marks/student/me').then((r) => r.data.data as MarkRow[]),
  });

  // Group by course
  const courses = Array.from(new Set(marks.map((m) => m.code)));
  const courseMap: Record<string, MarkRow[]> = {};
  marks.forEach((m) => {
    if (!courseMap[m.code]) courseMap[m.code] = [];
    courseMap[m.code].push(m);
  });

  const getTotal = (rows: MarkRow[]) => {
    const total = rows.reduce((sum, r) => sum + parseFloat(r.marks_obtained || '0'), 0);
    const max = rows.reduce((sum, r) => sum + parseFloat(r.max_marks || '0'), 0);
    return { total, max };
  };

  const getGrade = (percent: number) => {
    if (percent >= 80) return { grade: 'A', color: 'text-green-600' };
    if (percent >= 70) return { grade: 'B', color: 'text-blue-600' };
    if (percent >= 60) return { grade: 'C', color: 'text-yellow-600' };
    if (percent >= 50) return { grade: 'D', color: 'text-orange-600' };
    return { grade: 'F', color: 'text-red-600' };
  };

  const selectedRows = selectedCourse ? courseMap[selectedCourse] || [] : [];
  const { total: selTotal, max: selMax } = getTotal(selectedRows);
  const selPercent = selMax ? (selTotal / selMax) * 100 : 0;
  const { grade, color } = getGrade(selPercent);

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BarChart2 size={22} className="text-blue-600" /> My Marks
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Published results for your enrolled courses</p>
      </div>

      {courses.length === 0 ? (
        <div className="card text-center py-12">
          <BarChart2 size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No results published yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {courses.map((code) => {
            const rows = courseMap[code];
            const { total, max } = getTotal(rows);
            const pct = max ? (total / max) * 100 : 0;
            const { grade: g, color: c } = getGrade(pct);
            return (
              <div key={code} className="card cursor-pointer hover:shadow-md transition-shadow"
                   onClick={() => setSelectedCourse(code)}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{code}</span>
                    <h3 className="font-semibold text-gray-900 mt-1">{rows[0].title}</h3>
                    <p className="text-xs text-gray-400">{rows[0].credit_units} credit units</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">{total.toFixed(2)}</p>
                    <p className="text-xs text-gray-400">out of {max}</p>
                    <span className={`text-sm font-bold ${c}`}>{g}</span>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="mt-3 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="font-bold text-gray-900">My marks</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {selectedCourse} — {selectedRows[0]?.title}
                </p>
              </div>
              <button onClick={() => setSelectedCourse(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              {/* Total score */}
              <div className="flex items-center gap-4 mb-5">
                <div>
                  <span className="text-4xl font-bold text-gray-900">{selTotal.toFixed(2)}</span>
                  <span className="text-gray-400 text-lg"> / {selMax}</span>
                </div>
                <span className={`text-2xl font-bold ${color}`}>{grade}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: `${selPercent}%` }} />
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b">
                    <th className="pb-2 font-medium">Component</th>
                    <th className="pb-2 font-medium text-right">Your mark</th>
                    <th className="pb-2 font-medium text-right">Out of</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {selectedRows.sort((a, b) => a.sort_order - b.sort_order).map((r, i) => {
                    const isSubtotal = r.component?.toLowerCase().includes('sub-total') || r.component?.toLowerCase().includes('total');
                    return (
                      <tr key={i} className={isSubtotal ? 'bg-gray-50 font-semibold' : ''}>
                        <td className="py-2.5 text-gray-700">{r.component}</td>
                        <td className="py-2.5 text-right text-gray-900">
                          {r.marks_obtained !== null ? parseFloat(r.marks_obtained || '0').toFixed(2) : '—'}
                        </td>
                        <td className="py-2.5 text-right text-gray-500">{r.max_marks}</td>
                      </tr>
                    );
                  })}
                  <tr className="font-bold border-t-2 border-gray-200">
                    <td className="pt-3 text-gray-900">Total</td>
                    <td className="pt-3 text-right text-gray-900">{selTotal.toFixed(2)}</td>
                    <td className="pt-3 text-right text-gray-500">{selMax}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-6 pb-6">
              <button onClick={() => setSelectedCourse(null)} className="btn-secondary w-full">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
