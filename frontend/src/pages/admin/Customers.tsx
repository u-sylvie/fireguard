import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import { customerApi } from '../../api/customer.api';
import type { Customer, AccountStatus } from '../../types';

interface CustomerRow {
  id: string;
  fullName: string;
  nationalId: string;
  email: string;
  phoneNumber: string;
  address: string;
  accountStatus: AccountStatus;
  extinguisherCount: number;
  createdAt: string;
  userId: string;
}

interface CustomerFormData {
  fullName: string;
  nationalId: string;
  email: string;
  password: string;
  phoneNumber: string;
  address: string;
}

const emptyForm: CustomerFormData = {
  fullName: '',
  nationalId: '',
  email: '',
  password: '',
  phoneNumber: '',
  address: '',
};

const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const LIMIT = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<CustomerRow | null>(null);
  const [form, setForm] = useState<CustomerFormData>(emptyForm);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CustomerRow | null>(null);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customerApi.getAll({
        page,
        limit: LIMIT,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      const { data: resData } = res.data;
      const pagination = res.data.pagination;
      const rows: CustomerRow[] = (resData as Customer[]).map((c) => ({
        id: c.id,
        fullName: c.fullName,
        nationalId: c.nationalId,
        email: c.user?.email ?? '',
        phoneNumber: c.phoneNumber,
        address: c.address,
        accountStatus: (c.user?.accountStatus ?? 'ACTIVE') as AccountStatus,
        extinguisherCount: c.fireExtinguishers?.length ?? 0,
        createdAt: c.createdAt,
        userId: c.userId,
      }));
      setCustomers(rows);
      setTotalPages(pagination?.totalPages ?? 1);
      setTotal(pagination?.total ?? rows.length);
    } catch (err) {
      toast.error('Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openAdd = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (c: CustomerRow) => {
    setEditTarget(c);
    setForm({
      fullName: c.fullName,
      nationalId: c.nationalId,
      email: c.email,
      password: '',
      phoneNumber: c.phoneNumber,
      address: c.address,
    });
    setModalOpen(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editTarget) {
        await customerApi.update(editTarget.id, {
          fullName: form.fullName,
          phoneNumber: form.phoneNumber,
          address: form.address,
        });
        toast.success('Customer updated successfully');
      } else {
        await customerApi.create(form);
        toast.success('Customer created successfully');
      }
      setModalOpen(false);
      fetchCustomers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Operation failed';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const openDelete = (c: CustomerRow) => {
    setDeleteTarget(c);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await customerApi.delete(deleteTarget.id);
      toast.success('Customer deleted');
      setConfirmOpen(false);
      setDeleteTarget(null);
      fetchCustomers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Delete failed';
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
            <p className="text-gray-500 text-sm mt-1">{total} total customers</p>
          </div>
          <button
            onClick={openAdd}
            className="btn-primary flex items-center gap-2 self-start sm:self-auto"
          >
            <span className="text-lg leading-none">+</span> Add Customer
          </button>
        </div>

        {/* Filters */}
        <div className="card mb-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by name, email, or national ID…"
            value={search}
            onChange={handleSearchChange}
            className="input flex-1"
          />
          <select value={statusFilter} onChange={handleStatusChange} className="input w-full sm:w-44">
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>

        {/* Table */}
        <div className="card overflow-hidden p-0">
          {loading ? (
            <LoadingSpinner size="lg" className="py-20" />
          ) : customers.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <p className="text-4xl mb-3">👥</p>
              <p className="font-medium">No customers found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-100">
                <thead className="bg-gray-50">
                  <tr>
                    {['Full Name', 'National ID', 'Email', 'Phone', 'Address', 'Status', 'Extinguishers', 'Created', 'Actions'].map(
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
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{c.fullName}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{c.nationalId}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{c.email}</td>
                      <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{c.phoneNumber}</td>
                      <td className="px-4 py-3 text-gray-600 max-w-xs truncate">{c.address}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={c.accountStatus} />
                      </td>
                      <td className="px-4 py-3 text-center text-gray-700 font-semibold">{c.extinguisherCount}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap text-sm">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(c)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => openDelete(c)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-medium transition-colors"
                          >
                            Delete
                          </button>
                        </div>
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

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Customer' : 'Add Customer'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                name="fullName"
                value={form.fullName}
                onChange={handleFormChange}
                required
                className="input w-full"
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">National ID</label>
              <input
                name="nationalId"
                value={form.nationalId}
                onChange={handleFormChange}
                required
                disabled={!!editTarget}
                className="input w-full disabled:bg-gray-50 disabled:text-gray-400"
                placeholder="1 1990 7 1234567 1 2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleFormChange}
                required
                disabled={!!editTarget}
                className="input w-full disabled:bg-gray-50 disabled:text-gray-400"
                placeholder="jane@example.com"
              />
            </div>
            {!editTarget && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleFormChange}
                  required
                  className="input w-full"
                  placeholder="••••••••"
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
              <input
                name="phoneNumber"
                value={form.phoneNumber}
                onChange={handleFormChange}
                required
                className="input w-full"
                placeholder="+250 7XX XXX XXX"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <input
              name="address"
              value={form.address}
              onChange={handleFormChange}
              required
              className="input w-full"
              placeholder="KG 1 Ave, Kigali"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editTarget ? 'Update Customer' : 'Add Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete "${deleteTarget?.fullName}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </DashboardLayout>
  );
};

export default Customers;
