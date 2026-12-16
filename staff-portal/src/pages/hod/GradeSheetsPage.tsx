import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckSquare, ThumbsUp, ThumbsDown, Upload, Loader2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../store/authStore';

interface GradeSheet {
  id: string; course_code: string; course_title: string;
  lecturer_name: string; status: string; submitted_at: string;
  hod_comments: string; published_at: string;
}

export default function GradeSheetsPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const role = user?.role;
  const [comment, setComment] = useState('');
  const [acting, setActing] = useState<string | null>(null);

  const { data: sheets = [], isLoading } = useQuery<GradeSheet[]>({
    queryKey: ['grade-sheets'],
    queryFn: async () => {
      // Fetch all courses then grade sheets — simplified via courses endpoint
      const { data } = await api.get('/courses');
      return data.data.map((c: Record<string, unknown>) => ({
        id: c.grade_sheet_id || c.id,
        course_code: c.code,
        course_title: c.title,
        status: c.grade_sheet_status || 'draft',
      }));
    },
  });

  const approve = useMutation({
    mutationFn: ({ id, action }: { id: string; action: string }) =>
      api.patch(`/marks/grade-sheet/${id}/approve`, { action, comments: comment }),
    onSuccess: () => { toast.success('Grade sheet updated'); qc.invalidateQueries({ queryKey: ['grade-sheets'] }); setActing(null); setComment(''); },
    onError: () => toast.error('Action failed'),
  });

  const publish = useMutation({
    mutationFn: (id: string) => api.patch(`/marks/grade-sheet/${id}/publish`, {}),
    onSuccess: () => { toast.success('Results published'); qc.invalidateQueries({ queryKey: ['grade-sheets'] }); },
    onError: () => toast.error('Publish failed'),
  });

  const statusBadge: Record<string, string> = {
    draft: 'badge-gray', submitted: 'badge-yellow',
    approved: 'badge-blue', returned: 'badge-red', published: 'badge-green',
  };

  if (isLoading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <CheckSquare size={22} className="text-blue-600" /> Grade Sheets
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {role === 'head_of_department' ? 'Review and approve submitted grade sheets' : 'Publish approved results'}
        </p>
      </div>

      {sheets.length === 0 ? (
        <div className="card text-center py-12">
          <CheckSquare size={48} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">No grade sheets found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sheets.map((sheet) => (
            <div key={sheet.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{sheet.course_code}</span>
                  <h3 className="font-semibold text-gray-900 mt-1">{sheet.course_title}</h3>
                  {sheet.submitted_at && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      Submitted: {new Date(sheet.submitted_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
                <span className={`badge ${statusBadge[sheet.status] || 'badge-gray'}`}>{sheet.status}</span>
              </div>

              {sheet.hod_comments && (
                <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                  <p className="text-xs font-medium text-yellow-700">HOD Comments</p>
                  <p className="text-sm text-yellow-800 mt-0.5">{sheet.hod_comments}</p>
                </div>
              )}

              {/* HOD actions */}
              {role === 'head_of_department' && sheet.status === 'submitted' && (
                <div className="mt-4 space-y-3">
                  {acting === sheet.id && (
                    <textarea rows={2} className="input-field text-sm"
                      placeholder="Add comments (required for return)..."
                      value={comment} onChange={(e) => setComment(e.target.value)} />
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setActing(sheet.id); approve.mutate({ id: sheet.id, action: 'approve' }); }}
                      disabled={approve.isPending}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700"
                    >
                      {approve.isPending ? <Loader2 size={12} className="animate-spin" /> : <ThumbsUp size={12} />}
                      Approve
                    </button>
                    <button
                      onClick={() => { if (!comment) { setActing(sheet.id); return; } approve.mutate({ id: sheet.id, action: 'return' }); }}
                      disabled={approve.isPending}
                      className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-700 text-xs rounded-lg hover:bg-red-200"
                    >
                      <ThumbsDown size={12} /> Return
                    </button>
                  </div>
                </div>
              )}

              {/* Registrar publish */}
              {role === 'academic_registrar' && sheet.status === 'approved' && (
                <div className="mt-4">
                  <button
                    onClick={() => publish.mutate(sheet.id)}
                    disabled={publish.isPending}
                    className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700"
                  >
                    {publish.isPending ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                    Publish Results
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
