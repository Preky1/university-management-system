import { useQuery } from '@tanstack/react-query';
import { BookOpen, Users, CheckSquare, FileText, BarChart2 } from 'lucide-react';
import { useAuth } from '../../store/authStore';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role || '';
  const profile = user?.profile as Record<string, unknown> | null;
  const firstName = profile?.first_name as string || user?.username || 'Staff';

  const { data: courses } = useQuery({
    queryKey: ['staff-courses', role],
    queryFn: () => api.get('/courses/my-courses').then((r) => r.data.data),
    enabled: ['lecturer', 'head_of_department', 'dean'].includes(role),
  });

  const { data: requests } = useQuery({
    queryKey: ['pending-requests'],
    queryFn: () => api.get('/requests?status=pending').then((r) => r.data.data),
    enabled: ['academic_registrar', 'head_of_department', 'student_affairs_officer'].includes(role),
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {firstName}</h1>
        <p className="text-gray-500 text-sm mt-0.5">{user?.roleDisplay} Dashboard</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {courses && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-1"><BookOpen size={16} className="text-blue-500" /><p className="text-xs text-gray-500">Courses</p></div>
            <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
          </div>
        )}
        {requests && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex items-center gap-2 mb-1"><FileText size={16} className="text-orange-500" /><p className="text-xs text-gray-500">Pending Requests</p></div>
            <p className="text-2xl font-bold text-gray-900">{requests.length}</p>
          </div>
        )}
      </div>

      {/* Role-based quick actions */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {role === 'lecturer' && (<>
            <button onClick={() => navigate('/my-courses')} className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100"><BookOpen size={16} />My Courses</button>
            <button onClick={() => navigate('/attendance')} className="flex items-center gap-2 p-3 rounded-lg bg-teal-50 text-teal-700 text-sm font-medium hover:bg-teal-100"><Users size={16} />Attendance</button>
            <button onClick={() => navigate('/marks-entry')} className="flex items-center gap-2 p-3 rounded-lg bg-purple-50 text-purple-700 text-sm font-medium hover:bg-purple-100"><BarChart2 size={16} />Enter Marks</button>
          </>)}
          {role === 'head_of_department' && (<>
            <button onClick={() => navigate('/hod/courses')} className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100"><BookOpen size={16} />Department Courses</button>
            <button onClick={() => navigate('/hod/grade-sheets')} className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100"><CheckSquare size={16} />Review Grade Sheets</button>
            <button onClick={() => navigate('/requests')} className="flex items-center gap-2 p-3 rounded-lg bg-orange-50 text-orange-700 text-sm font-medium hover:bg-orange-100"><FileText size={16} />Student Requests</button>
          </>)}
          {(role === 'academic_registrar') && (<>
            <button onClick={() => navigate('/hod/grade-sheets')} className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100"><CheckSquare size={16} />Publish Results</button>
            <button onClick={() => navigate('/requests')} className="flex items-center gap-2 p-3 rounded-lg bg-orange-50 text-orange-700 text-sm font-medium hover:bg-orange-100"><FileText size={16} />All Requests</button>
          </>)}
          {(role === 'accountant' || role === 'finance_manager') && (
            <button onClick={() => navigate('/finance')} className="flex items-center gap-2 p-3 rounded-lg bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100"><BarChart2 size={16} />Finance</button>
          )}
        </div>
      </div>

      {/* Recent courses */}
      {courses && courses.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">My Courses</h2>
          <div className="space-y-2">
            {courses.slice(0, 5).map((c: Record<string, unknown>) => (
              <div key={c.id as string} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                <div>
                  <span className="text-xs font-bold text-blue-600 mr-2">{c.code as string}</span>
                  <span className="text-sm font-medium text-gray-900">{c.title as string}</span>
                </div>
                <span className="text-xs text-gray-400">{c.student_count ?? c.enrollment_count ?? 0} students</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
