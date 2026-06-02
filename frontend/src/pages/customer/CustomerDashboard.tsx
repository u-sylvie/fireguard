import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { dashboardApi } from '../../api/dashboard.api';
import type { CustomerDashboardStats } from '../../types';

const StatCard: React.FC<{
  label: string;
  value: number;
  icon: string;
  color: string;
  bg: string;
}> = ({ label, value, icon, color, bg }) => (
  <div className="card flex items-center gap-5">
    <div className={`${bg} rounded-xl p-4 text-3xl flex-shrink-0`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className={`text-3xl font-bold ${color}`}>{value.toLocaleString()}</p>
    </div>
  </div>
);

const CustomerDashboard: React.FC = () => {
  const [stats, setStats] = useState<CustomerDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardApi.getCustomerStats();
        setStats(res.data.data);
      } catch {
        toast.error('Failed to load dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">My Dashboard</h1>
        <p className="text-gray-500 mb-8">Overview of your fire extinguishers and notifications</p>

        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : stats ? (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatCard
                label="Total Extinguishers"
                value={stats.totalExtinguishers}
                icon="🧯"
                color="text-gray-700"
                bg="bg-gray-100"
              />
              <StatCard
                label="Active"
                value={stats.activeExtinguishers}
                icon="✅"
                color="text-green-700"
                bg="bg-green-50"
              />
              <StatCard
                label="Expiring Soon"
                value={stats.expiringSoon}
                icon="⏰"
                color="text-yellow-700"
                bg="bg-yellow-50"
              />
              <StatCard
                label="Expired"
                value={stats.expired}
                icon="❌"
                color="text-red-700"
                bg="bg-red-50"
              />
            </div>

            {/* Recent Notifications */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Recent Notifications</h2>
                {stats.unreadNotifications > 0 && (
                  <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-red-100 text-red-700">
                    {stats.unreadNotifications} unread
                  </span>
                )}
              </div>

              {stats.recentNotifications.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-3xl mb-2">🔔</p>
                  <p className="text-sm">No notifications yet</p>
                </div>
              ) : (
                <ul className="divide-y divide-gray-100">
                  {stats.recentNotifications.slice(0, 5).map((n) => (
                    <li
                      key={n.id}
                      className={`py-4 flex items-start gap-3 ${!n.isRead ? 'opacity-100' : 'opacity-70'}`}
                    >
                      <div
                        className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                          n.isRead ? 'bg-gray-300' : 'bg-red-500'
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{n.title}</p>
                        <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                      </div>
                      <span className="text-xs text-gray-400 flex-shrink-0">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : (
          <p className="text-gray-500">Failed to load stats</p>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CustomerDashboard;
