import api from './axios';

export const notificationApi = {
  getMyNotifications: (params?: { page?: number; limit?: number }) =>
    api.get('/notifications/my', { params }),

  getUnreadCount: () => api.get('/notifications/my/unread-count'),

  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),

  markAllAsRead: () => api.put('/notifications/my/mark-all-read'),

  getAllNotifications: (params?: { page?: number; limit?: number }) =>
    api.get('/notifications', { params }),
};
