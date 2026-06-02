import React, { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import Pagination from '../../components/common/Pagination';
import StatusBadge from '../../components/common/StatusBadge';
import { extinguisherApi } from '../../api/extinguisher.api';
import { customerApi } from '../../api/customer.api';
import type { FireExtinguisher, Customer, ExtinguisherType } from '../../types';

const EXTINGUISHER_TYPES: ExtinguisherType[] = [
  'DRY_POWDER',
  'CO2',
  'FOAM',
  'WATER',
  'WET_CHEMICAL',
  'CLEAN_AGENT',
];

interface ExtinguisherFormData {
  customerId: string;
  serialNumber: string;
  type: ExtinguisherType;
  purchaseDate: string;
  expiryDate: string;
  notes: string;
}

const emptyForm: ExtinguisherFormData = {
  customerId: '',
  serialNumber: '',
  type: 'DRY_POWDER',
  purchaseDate: '',
  expiryDate: '',
  notes: '',
};

const Extinguishers: React.FC = () => {
  const [extinguishers, setExtinguishers] = useState<FireExtinguisher[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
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
  const [editTarget, setEditTarget] = useState<FireExtinguisher | null>(null);
  const [form, setForm] = useState<ExtinguisherFormData>(emptyForm);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FireExtinguisher | null>(null);

  const fetchExtinguishers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await extinguisherApi.getAll({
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

  const fetchCustomers = useCallback(async () => {
    try {
      const res = await customerApi.getAll({ limit: 500 });
      setCustomers(res.data.data as Customer[]);
    } catch {
      // silently fail — customers are used only for the dropdown
    }
  }, []);

  useEffect(() => {
    fetchExtinguishers();
  }, [fetchExtinguishers]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openAdd = () => {
    setEditTarget(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (e: FireExtinguisher) => {
    setEditTarget(e);
    setForm({
      customerId: e.customerId,
      serialNumber: e.serialNumber,
      type: e.type,
      purchaseDate: e.purchaseDate.split('T')[0],
      expiryDate: e.expiryDate.split('T')[0],
      notes: e.notes ?? '',
    });
    setModalOpen(true);
  };

  const handleFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSaving(true);
    try {
      if (editTarget) {
        await extinguisherApi.update(editTarget.id, {
          serialNumber: form.serialNumber,
          type: form.type,
          purchaseDate: form.purchaseDate,
          expiryDate: form.expiryDate,
          notes: form.notes || undefined,
        });
        toast.success('Extinguisher updated');
      } else {
        await extinguisherApi.create({
          customerId: form.customerId,
          serialNumber: form.serialNumber,
          type: form.type,
          purchaseDate: form.purchaseDate,
          expiryDate: form.expiryDate,
          notes: form.notes || undefined,
        });
        toast.success('Extinguisher added');
      }
      setModalOpen(false);
      fetchExtinguishers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Operation failed';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const openDelete = (e: FireExtinguisher) => {
    setDeleteTarget(e);
    setConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await extinguisherApi.delete(deleteTarget.id);
      toast.success('Extinguisher deleted');
      setConfirmOpen(false);
      setDeleteTarget(null);
      fetchExtinguishers();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Delete failed';
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Extinguishers</h1>
            <p className="text-gray-500 text-sm mt-1">{total} total records</p>
          </div>
          <button onClick={openAdd} className="btn-primary flex items-center gap-2 self-start sm:self-auto">
            <span className="text-lg leading-none">+</span> Add Extinguisher
          </button>
        </div>

        {/* Filters */}
        <div className="card mb-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            placeholder="Search by serial number or customer name…"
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
                    {['Serial No', 'Type', 'Customer', 'Purchase Date', 'Expiry Date', 'Status', 'Actions'].map(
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
                  {extinguishers.map((e) => (
                    <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-mono text-sm font-medium text-gray-900 whitespace-nowrap">
                        {e.serialNumber}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                        {e.type.replace(/_/g, ' ')}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                        {e.customer?.fullName ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                        {new Date(e.purchaseDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
                        {new Date(e.expiryDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={e.status} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(e)}
                            className="text-xs px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => openDelete(e)}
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
        title={editTarget ? 'Edit Extinguisher' : 'Add Extinguisher'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {!editTarget && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
              <select
                name="customerId"
                value={form.customerId}
                onChange={handleFormChange}
                required
                className="input w-full"
              >
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} — {c.nationalId}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Serial Number</label>
              <input
                name="serialNumber"
                value={form.serialNumber}
                onChange={handleFormChange}
                required
                className="input w-full"
                placeholder="EXT-2024-001"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select name="type" value={form.type} onChange={handleFormChange} required className="input w-full">
                {EXTINGUISHER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Date</label>
              <input
                name="purchaseDate"
                type="date"
                value={form.purchaseDate}
                onChange={handleFormChange}
                required
                className="input w-full"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
              <input
                name="expiryDate"
                type="date"
                value={form.expiryDate}
                onChange={handleFormChange}
                required
                className="input w-full"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleFormChange}
              rows={3}
              className="input w-full resize-none"
              placeholder="Any additional notes…"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary" disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editTarget ? 'Update' : 'Add Extinguisher'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        title="Delete Extinguisher"
        message={`Delete extinguisher "${deleteTarget?.serialNumber}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={deleting}
      />
    </DashboardLayout>
  );
};

export default Extinguishers;
