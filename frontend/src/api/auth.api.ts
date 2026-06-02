import api from './axios';

export const authApi = {
  register: (data: {
    fullName: string;
    nationalId: string;
    email: string;
    password: string;
    phoneNumber: string;
    address: string;
  }) => api.post('/auth/register', data),

  login: (data: { email: string; password: string }) => api.post('/auth/login', data),

  verifyEmail: (data: { email: string; otp: string; purpose: string }) =>
    api.post('/auth/verify-email', data),

  resendOtp: (data: { email: string; purpose?: string }) => api.post('/auth/resend-otp', data),

  forgotPassword: (data: { email: string }) => api.post('/auth/forgot-password', data),

  resetPassword: (data: { token: string; newPassword: string }) =>
    api.post('/auth/reset-password', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),

  getProfile: () => api.get('/auth/profile'),

  updateProfile: (data: { fullName?: string; phoneNumber?: string; address?: string }) =>
    api.put('/auth/profile', data),
};
