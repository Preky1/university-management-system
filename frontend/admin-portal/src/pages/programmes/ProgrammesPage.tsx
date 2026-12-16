import { BookOpen } from 'lucide-react';

export default function ProgrammesPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><BookOpen size={22} className="text-indigo-600" />Programmes</h1>
        <p className="text-gray-500 text-sm mt-0.5">Academic programmes across all faculties</p>
      </div>
      <div className="card text-center py-16">
        <BookOpen size={48} className="text-gray-200 mx-auto mb-3" />
        <p className="text-gray-500 font-medium">Programmes management coming soon</p>
        <p className="text-gray-400 text-sm mt-1">Seed your programmes via the database seed script, then extend this page to list and manage them.</p>
      </div>
    </div>
  );
}
