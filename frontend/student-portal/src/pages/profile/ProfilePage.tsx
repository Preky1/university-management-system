import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { User, Mail, Phone, BookOpen, Calendar, Shield, Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useAuth } from '../../store/authStore';

export default function ProfilePage() {
  const { user } = useAuth();
  const profile = user?.profile as Record<string, unknown> | null;

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);

  const changePassword = useMutation({
    mutationFn: () =>
      api.patch('/auth/change-password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      }),
    onSuccess: () => {
      toast.success('Password changed successfully');
      setPasswordChanged(true);
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => { setShowPasswordForm(false); setPasswordChanged(false); }, 3000);
    },
    onError: (err: unknown) => {
      toast.error(
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to change password'
      );
    },
  });

  const handlePasswordSubmit = () => {
    if (!passwords.currentPassword || !passwords.newPassword) {
      toast.error('All fields are required');
      return;
    }
    if (passwords.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    changePassword.mutate();
  };

  const infoFields = [
    { label: 'Registration Number', value: (profile?.registration_number as string) || user?.username || '—', icon: User },
    { label: 'Full Name', value: `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim() || '—', icon: User },
    { label: 'Email Address', value: (user as unknown as Record<string, string>)?.email || '—', icon: Mail },
    { label: 'Phone Number', value: (profile?.phone as string) || '—', icon: Phone },
    { label: 'Programme', value: (profile?.programme_id as string) || '—', icon: BookOpen },
    { label: 'Year of Study', value: profile?.year_of_study ? `Year ${profile.year_of_study}` : '—', icon: Calendar },
    { label: 'Admission Date', value: profile?.admission_date ? new Date(profile.admission_date as string).toLocaleDateString() : '—', icon: Calendar },
    { label: 'Role', value: user?.roleDisplay || 'Student', icon: Shield },
  ];

  const displayName = profile
    ? `${profile.first_name ?? ''} ${profile.last_name ?? ''}`.trim()
    : user?.username || 'Student';

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Banner */}
      <div className="announce-banner">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <User size={22} /> My Profile
        </h1>
        <p className="text-blue-100 text-sm mt-0.5">Your personal and academic information</p>
      </div>

      {/* Profile card */}
      <div className="section-card">
        <div className="flex items-center gap-5 pb-5 mb-5 border-b border-gray-100">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #152b47, #1d4ed8)', border: '3px solid #3b82f6' }}
          >
            {displayName[0]?.toUpperCase() ?? 'S'}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">{displayName}</h2>
            <p className="text-sm text-gray-500">{(profile?.registration_number as string) || user?.username}</p>
            <span className="badge badge-navy mt-1">{user?.roleDisplay || 'Student'}</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          {infoFields.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50">
              <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon size={15} className="text-primary-700" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">{label}</p>
                <p className="text-sm font-semibold text-gray-900 mt-0.5 truncate">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Change password */}
      <div className="section-card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-header mb-0"><Shield size={18} /> Security</h3>
          <button
            onClick={() => setShowPasswordForm(!showPasswordForm)}
            className="btn-outline py-2 px-4 text-sm"
          >
            {showPasswordForm ? 'Cancel' : 'Change Password'}
          </button>
        </div>

        {!showPasswordForm && (
          <p className="text-sm text-gray-500">
            Keep your account secure. Use a strong password and change it regularly.
          </p>
        )}

        {showPasswordForm && (
          passwordChanged ? (
            <div className="text-center py-6">
              <CheckCircle size={40} className="text-green-500 mx-auto mb-3" />
              <p className="font-semibold text-green-700">Password changed successfully</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
                <div className="relative">
                  <input type={showCurrent ? 'text' : 'password'} className="input-field pr-10"
                    placeholder="Enter current password"
                    value={passwords.currentPassword}
                    onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} />
                  <button type="button" onClick={() => setShowCurrent(!showCurrent)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                <div className="relative">
                  <input type={showNew ? 'text' : 'password'} className="input-field pr-10"
                    placeholder="Minimum 8 characters"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} />
                  <button type="button" onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm New Password</label>
                <input type="password" className="input-field"
                  placeholder="Re-enter new password"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })} />
                {passwords.newPassword && passwords.confirmPassword && passwords.newPassword !== passwords.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords do not match</p>
                )}
              </div>
              <button
                onClick={handlePasswordSubmit}
                disabled={changePassword.isPending || !passwords.currentPassword || !passwords.newPassword}
                className="btn-primary w-full py-3"
              >
                {changePassword.isPending ? <Loader2 size={16} className="animate-spin" /> : <Shield size={16} />}
                {changePassword.isPending ? 'Changing...' : 'Change Password'}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
