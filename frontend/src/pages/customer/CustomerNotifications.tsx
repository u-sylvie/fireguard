import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { notificationApi } from '../../api/notification.api';
import type { Notification } from '../../types';

const CustomerNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 15;

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationApi.getMyNotifications({ page, limit: LIMIT });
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

  const handleMarkAsRead = async (n: Notification) => {
    if (n.isRead) return;
    try {
      await notificationApi.markAsRead(n.id);
      setNotifications((prev) =>
        prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
      );
    } catch {
      toast.error('Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Failed to mark all as read');
    } finally {
      setMarkingAll(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
            <p className="text-gray-500 text-sm mt-1">
              {total} total · {unreadCount} unread
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              disabled={markingAll}
              className="btn-secondary self-start sm:self-auto disabled:opacity-50"
            >
              {markingAll ? 'Marking…' : 'Mark All as Read'}
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : notifications.length === 0 ? (
          <div className="card text-center py-16 text-gray-400">
            <p className="text-4xl mb-3">🔔</p>
            <p className="font-medium">No notifications yet</p>
          </div>
        ) : (
          <div className="card overflow-hidden p-0">
            <ul className="divide-y divide-gray-100">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  onClick={() => handleMarkAsRead(n)}
                  className={`flex gap-4 px-5 py-4 transition-colors ${
                    n.isRead
                      ? 'bg-white hover:bg-gray-50 cursor-default'
                      : 'bg-red-50 hover:bg-red-100 cursor-pointer'
                  }`}
                  title={n.isRead ? undefined : 'Click to mark as read'}
                >
                  <div className="flex-shrink-0 mt-1">
                    <div
                      className={`w-2.5 h-2.5 rounded-full ${
                        n.isRead ? 'bg-gray-300' : 'bg-red-500'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold ${n.isRead ? 'text-gray-700' : 'text-gray-900'}`}>
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <span className="flex-shrink-0 text-xs px-2 py-0.5 rounded-full bg-red-200 text-red-700 font-medium">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-3">{n.message}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-100">
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CustomerNotifications;
