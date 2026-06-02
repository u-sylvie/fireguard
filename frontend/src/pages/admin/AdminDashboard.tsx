import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { dashboardApi } from '../../api/dashboard.api';
import type { AdminDashboardStats } from '../../types';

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

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await dashboardApi.getAdminStats();
        setStats(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
        <p className="text-gray-500 mb-8">Overview of your fire extinguisher management system</p>

        {loading ? (
          <LoadingSpinner size="lg" className="py-20" />
        ) : stats ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard label="Total Customers" value={stats.totalCustomers} icon="👥" color="text-blue-700" bg="bg-blue-50" />
            <StatCard label="Total Extinguishers" value={stats.totalExtinguishers} icon="🧯" color="text-gray-700" bg="bg-gray-100" />
            <StatCard label="Active Extinguishers" value={stats.activeExtinguishers} icon="✅" color="text-green-700" bg="bg-green-50" />
            <StatCard label="Expiring Soon" value={stats.expiringSoon} icon="⏰" color="text-yellow-700" bg="bg-yellow-50" />
            <StatCard label="Expired" value={stats.expired} icon="❌" color="text-red-700" bg="bg-red-50" />
            <StatCard label="Notifications Sent" value={stats.totalNotificationsSent} icon="🔔" color="text-purple-700" bg="bg-purple-50" />
          </div>
        ) : (
          <p className="text-gray-500">Failed to load stats</p>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
