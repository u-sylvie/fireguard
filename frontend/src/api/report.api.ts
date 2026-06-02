import api from './axios';

export const reportApi = {
  customerReport: () => api.get('/reports/customers'),
  extinguisherReport: () => api.get('/reports/extinguishers'),
  expiringReport: () => api.get('/reports/expiring'),
  expiredReport: () => api.get('/reports/expired'),
  notificationReport: () => api.get('/reports/notifications'),
};
