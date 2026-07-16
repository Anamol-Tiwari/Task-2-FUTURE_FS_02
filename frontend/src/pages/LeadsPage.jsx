import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../layouts/DashboardLayout';
import LeadFilters from '../components/LeadFilters';
import Pagination from '../components/Pagination';
import LeadFormModal from '../components/LeadFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { StatusBadge, PriorityBadge } from '../components/Badge';
import { SkeletonRow } from '../components/Skeleton';
import { leadService } from '../services';
import { useDebounce } from '../hooks/useDebounce';

const DEFAULT_FILTERS = { search: '', status: '', source: '', priority: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1 };

export default function LeadsPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const debouncedSearch = useDebounce(filters.search);
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [exporting, setExporting] = useState(false);

  const queryParams = { ...filters, search: debouncedSearch, limit: 10 };

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const { data, pagination: p } = await leadService.list(queryParams);
      setLeads(data);
      setPagination(p);
    } catch (err) {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, filters.status, filters.source, filters.priority, filters.sortBy, filters.sortOrder, filters.page]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleDelete = async () => {
    try {
      await leadService.remove(deleteTarget._id);
      toast.success('Lead deleted');
      setDeleteTarget(null);
      fetchLeads();
    } catch (err) {
      toast.error('Failed to delete lead');
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await leadService.exportCsv(queryParams);
      toast.success('CSV export started');
    } catch (err) {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  return (
    <DashboardLayout title="Leads">
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <LeadFilters filters={filters} onChange={setFilters} />
          <div className="flex gap-2 shrink-0">
            <button className="btn-outline" onClick={handleExport} disabled={exporting}>
              {exporting ? 'Exporting…' : '⬇ Export CSV'}
            </button>
            <button
              className="btn-primary"
              onClick={() => {
                setEditingLead(null);
                setModalOpen(true);
              }}
            >
              + Add Lead
            </button>
          </div>
        </div>

        <div className="card-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700/60 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="py-3 px-4 font-medium">Name</th>
                <th className="py-3 px-4 font-medium">Company</th>
                <th className="py-3 px-4 font-medium">Source</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium">Priority</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading &&
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}

              {!loading && leads.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      title="No leads found"
                      message="Try adjusting your filters, or add your first lead."
                      action={
                        <button className="btn-primary mt-2" onClick={() => setModalOpen(true)}>
                          + Add Lead
                        </button>
                      }
                    />
                  </td>
                </tr>
              )}

              {!loading &&
                leads.map((lead) => (
                  <tr
                    key={lead._id}
                    className="border-b border-slate-100 dark:border-slate-700/40 hover:bg-slate-50 dark:hover:bg-slate-700/20 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <Link to={`/leads/${lead._id}`} className="font-medium text-slate-800 dark:text-slate-100 hover:text-primary">
                        {lead.name}
                      </Link>
                      <p className="text-xs text-slate-400">{lead.email}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{lead.company || '—'}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{lead.source}</td>
                    <td className="py-3 px-4"><StatusBadge status={lead.status} /></td>
                    <td className="py-3 px-4"><PriorityBadge priority={lead.priority} /></td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-2">
                        <button
                          className="text-xs font-medium text-primary hover:underline"
                          onClick={() => {
                            setEditingLead(lead);
                            setModalOpen(true);
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="text-xs font-medium text-danger hover:underline"
                          onClick={() => setDeleteTarget(lead)}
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

        <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={(page) => setFilters((f) => ({ ...f, page }))} />
      </div>

      <LeadFormModal
        open={modalOpen}
        lead={editingLead}
        onClose={() => setModalOpen(false)}
        onSaved={fetchLeads}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete this lead?"
        message={`This will permanently remove "${deleteTarget?.name}" and all of its notes.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  );
}
