import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { reportApi } from '../../api/report.api';
import { exportToCsv } from '../../utils/exportCsv';

type TabKey = 'customers' | 'extinguishers' | 'expiring' | 'expired' | 'notifications';

interface TabConfig {
  key: TabKey;
  label: string;
  icon: string;
  fetcher: () => Promise<{ data: unknown }>;
  filename: string;
}

const TABS: TabConfig[] = [
  { key: 'customers', label: 'Customers', icon: '👥', fetcher: reportApi.customerReport, filename: 'customers-report.csv' },
  { key: 'extinguishers', label: 'Extinguishers', icon: '🧯', fetcher: reportApi.extinguisherReport, filename: 'extinguishers-report.csv' },
  { key: 'expiring', label: 'Expiring Soon', icon: '⏰', fetcher: reportApi.expiringReport, filename: 'expiring-report.csv' },
  { key: 'expired', label: 'Expired', icon: '❌', fetcher: reportApi.expiredReport, filename: 'expired-report.csv' },
  { key: 'notifications', label: 'Notifications', icon: '🔔', fetcher: reportApi.notificationReport, filename: 'notifications-report.csv' },
];

// Generic table renderer — renders any array of plain objects
const DataTable: React.FC<{ data: Record<string, unknown>[] }> = ({ data }) => {
  if (!data.length) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="font-medium">No data available</p>
      </div>
    );
  }
  const headers = Object.keys(data[0]);
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-100">
        <thead className="bg-gray-50">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap"
              >
                {h.replace(/([A-Z])/g, ' $1').trim()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-50">
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-gray-50 transition-colors">
              {headers.map((h) => (
                <td key={h} className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap max-w-xs truncate">
                  {row[h] === null || row[h] === undefined
                    ? '—'
                    : typeof row[h] === 'boolean'
                    ? row[h]
                      ? 'Yes'
                      : 'No'
                    : String(row[h])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>('customers');
  const [tabData, setTabData] = useState<Record<TabKey, Record<string, unknown>[] | null>>({
    customers: null,
    extinguishers: null,
    expiring: null,
    expired: null,
    notifications: null,
  });
  const [loadingTab, setLoadingTab] = useState<TabKey | null>(null);

  const loadTab = async (tab: TabKey) => {
    if (tabData[tab] !== null) return; // already loaded
    setLoadingTab(tab);
    try {
      const config = TABS.find((t) => t.key === tab)!;
      const res = await config.fetcher();
      const raw = (res as { data: { data?: unknown } }).data;
      const rows = Array.isArray(raw?.data) ? (raw.data as Record<string, unknown>[]) : Array.isArray(raw) ? (raw as Record<string, unknown>[]) : [];
      setTabData((prev) => ({ ...prev, [tab]: rows }));
    } catch {
      toast.error(`Failed to load ${tab} report`);
    } finally {
      setLoadingTab(null);
    }
  };

  useEffect(() => {
    loadTab(activeTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleExport = () => {
    const data = tabData[activeTab];
    if (!data || data.length === 0) {
      toast.error('No data to export');
      return;
    }
    const config = TABS.find((t) => t.key === activeTab)!;
    exportToCsv(config.filename, data);
    toast.success(`${config.label} report exported`);
  };

  const currentData = tabData[activeTab];
  const isLoading = loadingTab === activeTab;

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
            <p className="text-gray-500 text-sm mt-1">View and export system reports</p>
          </div>
          <button
            onClick={handleExport}
            disabled={isLoading || !currentData}
            className="btn-primary flex items-center gap-2 self-start sm:self-auto disabled:opacity-50"
          >
            ⬇ Export CSV
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex gap-1 overflow-x-auto" aria-label="Report tabs">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? 'border-red-600 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
                {tabData[tab.key] !== null && (
                  <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-gray-100 text-gray-500">
                    {tabData[tab.key]!.length}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="card overflow-hidden p-0">
          {isLoading ? (
            <LoadingSpinner size="lg" className="py-20" />
          ) : currentData ? (
            <DataTable data={currentData} />
          ) : (
            <LoadingSpinner size="lg" className="py-20" />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Reports;
