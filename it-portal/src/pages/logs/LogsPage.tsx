import { FileText } from 'lucide-react';

export default function LogsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2"><FileText size={20} className="text-cyan-400" />Audit Logs</h1>
        <p className="text-gray-500 text-sm mt-0.5">System activity and security audit trail</p>
      </div>
      <div className="card text-center py-16">
        <FileText size={40} className="text-gray-700 mx-auto mb-3" />
        <p className="text-gray-400 font-medium">Audit log viewer</p>
        <p className="text-gray-600 text-sm mt-1">Extend the backend to expose GET /api/admin/audit-logs and render them here.</p>
        <div className="mt-4 text-xs text-gray-600 font-mono">
          Logged in audit_logs table: marks, attendance corrections, payments, approvals, account changes
        </div>
      </div>
    </div>
  );
}
