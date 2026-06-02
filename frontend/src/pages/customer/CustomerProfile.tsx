import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { authApi } from '../../api/auth.api';
import { useAuth } from '../../context/AuthContext';
import type { User } from '../../types';

interface ProfileForm {
  fullName: string;
  phoneNumber: string;
  address: string;
}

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

const CustomerProfile: React.FC = () => {
  const { updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState<ProfileForm>({
    fullName: '',
    phoneNumber: '',
    address: '',
  });
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState<PasswordForm>(emptyPwForm);
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await authApi.getProfile();
        const data = res.data.data as User & { customer?: { fullName: string; phoneNumber: string; address: string } };
        setProfileForm({
          fullName: data.customer?.fullName ?? '',
          phoneNumber: data.customer?.phoneNumber ?? '',
          address: data.customer?.address ?? '',
        });
      } catch {
        setProfileError(true);
      } finally {
        setProfileLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleProfileChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setProfileForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({
        fullName: profileForm.fullName,
        phoneNumber: profileForm.phoneNumber,
        address: profileForm.address,
      });
      updateUser(res.data.data as User);
      toast.success('Profile updated successfully');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Failed to update profile';
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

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
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your personal information</p>
        </div>

        {profileLoading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : profileError ? (
          <div className="card text-center py-12 text-gray-500">
            <p className="text-3xl mb-3">⚠️</p>
            <p className="font-medium">Unable to load profile information.</p>
            <p className="text-sm mt-1 text-gray-400">Please refresh the page and try again.</p>
          </div>
        ) : (
          <>
            {/* Profile Info */}
            <div className="card mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h2>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    name="fullName"
                    value={profileForm.fullName}
                    onChange={handleProfileChange}
                    required
                    className="input w-full"
                    placeholder="Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    name="phoneNumber"
                    value={profileForm.phoneNumber}
                    onChange={handleProfileChange}
                    required
                    className="input w-full"
                    placeholder="+250 7XX XXX XXX"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input
                    name="address"
                    value={profileForm.address}
                    onChange={handleProfileChange}
                    required
                    className="input w-full"
                    placeholder="KG 1 Ave, Kigali"
                  />
                </div>
                <div className="pt-1">
                  <button
                    type="submit"
                    className="btn-primary w-full sm:w-auto"
                    disabled={savingProfile}
                  >
                    {savingProfile ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>

            {/* Change Password */}
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Change Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Password
                  </label>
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm New Password
                  </label>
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
                  <button
                    type="submit"
                    className="btn-primary w-full sm:w-auto"
                    disabled={savingPw}
                  >
                    {savingPw ? 'Updating…' : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CustomerProfile;
