import { useAuth } from '../../store/authStore';
import { User, Mail, Phone, BookOpen, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const profile = user?.profile as Record<string, unknown> | null;

  const fields = [
    { label: 'Registration Number', value: profile?.registration_number as string, icon: User },
    { label: 'Full Name', value: `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim() || '—', icon: User },
    { label: 'Email', value: user?.email || '—', icon: Mail },
    { label: 'Phone', value: profile?.phone as string || '—', icon: Phone },
    { label: 'Programme', value: profile?.programme_id as string || '—', icon: BookOpen },
    { label: 'Year of Study', value: profile?.year_of_study as string || '—', icon: Calendar },
    { label: 'Admission Date', value: profile?.admission_date ? new Date(profile.admission_date as string).toLocaleDateString() : '—', icon: Calendar },
    { label: 'Role', value: user?.roleDisplay || '—', icon: User },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <User size={22} className="text-blue-600" /> My Profile
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Your personal and academic information</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-2xl font-bold text-white">
            {String(profile?.first_name ?? user?.username ?? 'S')[0].toUpperCase()}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {profile?.first_name as string} {profile?.last_name as string}
            </h2>
            <p className="text-sm text-gray-500">{user?.username}</p>
            <span className="badge badge-blue mt-1">{user?.roleDisplay}</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {fields.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
              <Icon size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs text-gray-400 font-medium">{label}</p>
                <p className="text-sm text-gray-900 font-medium mt-0.5">{value || '—'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
