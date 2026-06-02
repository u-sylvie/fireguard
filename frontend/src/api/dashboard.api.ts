import api from './axios';
import { reportApi } from './report.api';

export const dashboardApi = {
  getAdminStats: () => api.get('/dashboard/admin'),
  getCustomerStats: () => api.get('/dashboard/customer'),
};

export { reportApi };
