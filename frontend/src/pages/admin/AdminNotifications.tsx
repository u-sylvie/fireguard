import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { notificationApi } from '../../api/notification.api';
import type { Notification } from '../../types';

const AdminNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 20;

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationApi.getAllNotifications({ page, limit: LIMIT });
      const { data: resData, pagination } = res.data;
      setNotifications(resData as Notification[]);
      setTotalPages(pagination?.totalPages ?? 1);
      setTotal(pagination?.total ?? (resData as Notification[]).length);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">All Notifications</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total notifications sent</p>
        </div>

        <div className="card overflow-hidden p-0">
          {loading ? (
            <LoadingSpinner size="lg" className="py-20" />
          ) : notifications.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">🔔</p>
              <p className="font-medium">No notifications found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Title', 'Message', 'User Email', 'Read Status', 'Date'].map((h) => (
                      <th
                        key={h}
                        className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-50">
                  {notifications.map((n) => (
                    <tr key={n.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 max-w-xs truncate">{n.title}</td>
                      <td className="px-4 py-3 text-gray-600 max-w-md truncate">{n.message}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{n.user?.email ?? '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {n.isRead ? (
                          <span className="badge-active">Read</span>
                        ) : (
                          <span className="badge-expiring">Unread</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-sm">
                        {new Date(n.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-100">
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminNotifications;
