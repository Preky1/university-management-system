import { Building2 } from 'lucide-react';

export default function FacultiesPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Building2 size={22} className="text-indigo-600" />Faculties & Departments</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage university structure</p>
      </div>
      <div className="card text-center py-16">
        <Building2 size={48} className="text-gray-200 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">Faculty management</p>
        <p className="text-gray-400 text-sm mt-1">Use the API to seed faculties, departments and campuses via the migration and seed scripts, then this UI will display them here.</p>
        <div className="mt-6 p-4 bg-indigo-50 rounded-lg text-left max-w-sm mx-auto">
          <p className="text-xs font-semibold text-indigo-700 mb-2">API Endpoints available:</p>
          <code className="text-xs text-indigo-600 block">GET /api/courses</code>
          <code className="text-xs text-indigo-600 block">POST /api/courses</code>
          <code className="text-xs text-indigo-600 block">GET /api/users/roles</code>
        </div>
      </div>
    </div>
  );
}
