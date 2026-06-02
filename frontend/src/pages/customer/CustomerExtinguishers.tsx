import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import { extinguisherApi } from '../../api/extinguisher.api';
import type { FireExtinguisher } from '../../types';

const daysUntilExpiry = (expiryDate: string): number => {
  const now = new Date();
  const expiry = new Date(expiryDate);
  const diff = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
};

const CustomerExtinguishers: React.FC = () => {
  const [extinguishers, setExtinguishers] = useState<FireExtinguisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 10;

  const fetchExtinguishers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await extinguisherApi.getMyExtinguishers({
        page,
        limit: LIMIT,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      const { data: resData, pagination } = res.data;
      setExtinguishers(resData as FireExtinguisher[]);
      setTotalPages(pagination?.totalPages ?? 1);
      setTotal(pagination?.total ?? (resData as FireExtinguisher[]).length);
    } catch {
      toast.error('Failed to load extinguishers');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchExtinguishers();
  }, [fetchExtinguishers]);

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Extinguishers</h1>
          <p className="text-gray-500 text-sm mt-1">{total} extinguisher{total !== 1 ? 's' : ''} registered</p>
        </div>

        {/* Filters */}
        <div className="card mb-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by serial number…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="input flex-1"
          />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="input w-full sm:w-48"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRING_SOON">Expiring Soon</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>

        {/* Table */}
        <div className="card overflow-hidden p-0">
          {loading ? (
            <LoadingSpinner size="lg" className="py-20" />
          ) : extinguishers.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">🧯</p>
              <p className="font-medium">No extinguishers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Serial No', 'Type', 'Purchase Date', 'Expiry Date', 'Days Until Expiry', 'Status'].map(
                      (h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
                        >
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-50">
                  {extinguishers.map((e) => {
                    const days = daysUntilExpiry(e.expiryDate);
                    return (
                      <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 font-mono text-sm font-medium text-gray-900 whitespace-nowrap">
                          {e.serialNumber}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                          {e.type.replace(/_/g, ' ')}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                          {new Date(e.purchaseDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                          {new Date(e.expiryDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {days < 0 ? (
                            <span className="text-sm text-red-600 font-semibold">Expired</span>
                          ) : (
                            <span
                              className={`text-sm font-semibold ${
                                days <= 30
                                  ? 'text-yellow-600'
                                  : 'text-green-700'
                              }`}
                            >
                              {days} day{days !== 1 ? 's' : ''}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge status={e.status} />
                        </td>
                      </tr>
                    );
                  })}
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

export default CustomerExtinguishers;
