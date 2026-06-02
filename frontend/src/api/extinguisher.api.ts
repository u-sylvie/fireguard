import api from './axios';

export const extinguisherApi = {
  create: (data: {
    customerId: string;
    serialNumber: string;
    type: string;
    purchaseDate: string;
    expiryDate: string;
    notes?: string;
  }) => api.post('/extinguishers', data),

  getAll: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    customerId?: string;
  }) => api.get('/extinguishers', { params }),

  getById: (id: string) => api.get(`/extinguishers/${id}`),

  getMyExtinguishers: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) => api.get('/extinguishers/my/extinguishers', { params }),

  update: (
    id: string,
    data: {
      serialNumber?: string;
      type?: string;
      purchaseDate?: string;
      expiryDate?: string;
      notes?: string;
    }
  ) => api.put(`/extinguishers/${id}`, data),

  delete: (id: string) => api.delete(`/extinguishers/${id}`),

  getStats: () => api.get('/extinguishers/stats'),
};
