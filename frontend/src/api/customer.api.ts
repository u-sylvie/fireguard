import api from './axios';

export const customerApi = {
  create: (data: {
    fullName: string;
    nationalId: string;
    email: string;
    password: string;
    phoneNumber: string;
    address: string;
  }) => api.post('/customers', data),

  getAll: (params?: { page?: number; limit?: number; search?: string; status?: string }) =>
    api.get('/customers', { params }),

  getById: (id: string) => api.get(`/customers/${id}`),

  getMyProfile: () => api.get('/customers/me/profile'),

  update: (
    id: string,
    data: { fullName?: string; phoneNumber?: string; address?: string; accountStatus?: string }
  ) => api.put(`/customers/${id}`, data),

  delete: (id: string) => api.delete(`/customers/${id}`),
};
