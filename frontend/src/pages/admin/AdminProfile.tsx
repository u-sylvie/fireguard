import React, { useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { authApi } from '../../api/auth.api';
import { useAuth } from '../../context/AuthContext';

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const emptyPwForm: PasswordForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const AdminProfile: React.FC = () => {
  const { user } = useAuth();
  const [pwForm, setPwForm] = useState<PasswordForm>(emptyPwForm);
  const [savingPw, setSavingPw] = useState(false);

  const handlePwChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPwForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    setSavingPw(true);
    try {
      await authApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully');
      setPwForm(emptyPwForm);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to change password';
      toast.error(msg);
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Admin Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your account details</p>
        </div>

        {/* Profile Info Card */}
        <div className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Account Information</h2>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center text-2xl font-bold text-red-600">
              {user?.email?.[0]?.toUpperCase() ?? 'A'}
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-lg">{user?.email}</p>
              <span className="inline-block mt-1 px-3 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-700">
                {user?.role}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Email</p>
              <p className="text-gray-800 font-medium">{user?.email ?? '—'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Role</p>
              <p className="text-gray-800 font-medium">{user?.role ?? '—'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Account Status</p>
              <p className="text-gray-800 font-medium">{user?.accountStatus ?? '—'}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Email Verified</p>
              <p className="text-gray-800 font-medium">{user?.isEmailVerified ? 'Yes' : 'No'}</p>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Change Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input
                name="currentPassword"
                type="password"
                value={pwForm.currentPassword}
                onChange={handlePwChange}
                required
                className="input w-full"
                placeholder="Enter current password"
                autoComplete="current-password"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input
                name="newPassword"
                type="password"
                value={pwForm.newPassword}
                onChange={handlePwChange}
                required
                minLength={8}
                className="input w-full"
                placeholder="At least 8 characters"
                autoComplete="new-password"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input
                name="confirmPassword"
                type="password"
                value={pwForm.confirmPassword}
                onChange={handlePwChange}
                required
                minLength={8}
                className="input w-full"
                placeholder="Repeat new password"
                autoComplete="new-password"
              />
            </div>
            <div className="pt-1">
              <button type="submit" className="btn-primary w-full sm:w-auto" disabled={savingPw}>
                {savingPw ? 'Updating…' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminProfile;
