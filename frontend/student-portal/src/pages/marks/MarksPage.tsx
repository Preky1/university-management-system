import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X } from 'lucide-react';
import api from '../../services/api';

interface MarkRow {
  code: string; title: string; credit_units: number;
  component: string; max_marks: string; weight_percent: string;
  sort_order: number; marks_obtained: string | null;
  grade_sheet_status: string;
}

export default function MarksPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const { data: marks = [], isLoading } = useQuery({
    queryKey: ['my-marks'],
    queryFn: () => api.get('/marks/student/me').then((r) => r.data.data as MarkRow[]),
  });

  const courses = Array.from(new Set(marks.map((m) => m.code)));
  const courseMap: Record<string, MarkRow[]> = {};
  marks.forEach((m) => { if (!courseMap[m.code]) courseMap[m.code] = []; courseMap[m.code].push(m); });

  const getTotal = (rows: MarkRow[]) => ({
    total: rows.reduce((s, r) => s + parseFloat(r.marks_obtained || '0'), 0),
    max:   rows.reduce((s, r) => s + parseFloat(r.max_marks || '0'), 0),
  });

  const getGrade = (pct: number) => {
    if (pct >= 80) return { grade: 'A', color: '#22c55e' };
    if (pct >= 70) return { grade: 'B', color: '#3b82f6' };
    if (pct >= 60) return { grade: 'C', color: '#f59e0b' };
    if (pct >= 50) return { grade: 'D', color: '#f97316' };
    return { grade: 'F', color: '#ef4444' };
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" /></div>;

  const selectedRows = selected ? courseMap[selected] || [] : [];
  const { total: selTotal, max: selMax } = getTotal(selectedRows);
  const selPct = selMax ? (selTotal / selMax) * 100 : 0;
  const { grade, color } = getGrade(selPct);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="announce-banner">
        <h1 className="text-xl font-bold text-white">My Marks</h1>
        <p className="text-blue-100 text-sm mt-0.5">Published results for your enrolled courses</p>
      </div>

      {courses.length === 0 ? (
        <div className="section-card text-center py-12">
          <p className="text-gray-500">No results published yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {courses.map((code) => {
            const rows = courseMap[code];
            const { total, max } = getTotal(rows);
            const pct = max ? (total / max) * 100 : 0;
            const { grade: g, color: c } = getGrade(pct);
            return (
              <div key={code} className="section-card cursor-pointer hover:border-blue-500 transition-colors"
                   style={{ border: '1px solid #2d3748' }}
                   onClick={() => setSelected(code)}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-xs font-mono font-bold text-blue-400 bg-blue-900/30 px-2 py-0.5 rounded">
                      {code}
                    </span>
                    <h3 className="font-semibold text-white mt-1.5">{rows[0].title}</h3>
                    <p className="text-xs text-gray-500">{rows[0].credit_units} credit units</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-white">{total.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">out of {max}</p>
                    <span className="text-lg font-bold" style={{ color: c }}>{g}</span>
                  </div>
                </div>
                <div className="h-2 rounded-full" style={{ background: '#2d3748' }}>
                  <div className="h-full rounded-full transition-all"
                       style={{ width: `${pct}%`, background: c }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="rounded-2xl shadow-2xl w-full max-w-lg" style={{ background: '#1e2535', border: '1px solid #2d3748' }}>
            <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: '#2d3748' }}>
              <div>
                <h2 className="font-bold text-white">My marks</h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {selected} — {selectedRows[0]?.title}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-4 mb-5">
                <div>
                  <span className="text-4xl font-bold text-white">{selTotal.toFixed(2)}</span>
                  <span className="text-gray-400 text-lg"> / {selMax}</span>
                </div>
                <span className="text-2xl font-bold" style={{ color }}>{grade}</span>
                <div className="flex-1 h-2 rounded-full" style={{ background: '#2d3748' }}>
                  <div className="h-full rounded-full" style={{ width: `${selPct}%`, background: color }} />
                </div>
              </div>

              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left border-b" style={{ borderColor: '#2d3748' }}>
                    <th className="pb-2 text-xs text-gray-500 font-medium">Component</th>
                    <th className="pb-2 text-xs text-gray-500 font-medium text-right">Your mark</th>
                    <th className="pb-2 text-xs text-gray-500 font-medium text-right">Out of</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedRows.sort((a, b) => a.sort_order - b.sort_order).map((r, i) => (
                    <tr key={i} className="border-b" style={{ borderColor: '#2d3748' }}>
                      <td className="py-2.5 text-gray-300">{r.component}</td>
                      <td className="py-2.5 text-right text-white">
                        {r.marks_obtained !== null ? parseFloat(r.marks_obtained || '0').toFixed(2) : '—'}
                      </td>
                      <td className="py-2.5 text-right text-gray-500">{r.max_marks}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2" style={{ borderColor: '#3b82f6' }}>
                    <td className="pt-3 font-bold text-white">Total</td>
                    <td className="pt-3 text-right font-bold text-white">{selTotal.toFixed(2)}</td>
                    <td className="pt-3 text-right text-gray-500">{selMax}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="px-5 pb-5">
              <button onClick={() => setSelected(null)} className="btn-secondary w-full">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
