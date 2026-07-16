import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import DashboardLayout from '../layouts/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import LeadFormModal from '../components/LeadFormModal';
import { leadService } from '../services';
import { LEAD_STATUSES } from '../utils/constants';

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const fetchLead = () => {
    setLoading(true);
    leadService
      .getById(id)
      .then(({ data }) => setLead(data))
      .catch(() => toast.error('Lead not found'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchLead, [id]);

  const handleStatusChange = async (status) => {
    try {
      const { data } = await leadService.update(id, { status });
      setLead(data);
      toast.success(`Status changed to ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      const { data } = await leadService.addNote(id, noteText.trim());
      setLead((l) => ({ ...l, notes: data }));
      setNoteText('');
      toast.success('Note added');
    } catch {
      toast.error('Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const handleDeleteNote = async () => {
    try {
      await leadService.deleteNote(noteToDelete);
      setLead((l) => ({ ...l, notes: l.notes.filter((n) => n._id !== noteToDelete) }));
      setNoteToDelete(null);
      toast.success('Note deleted');
    } catch {
      toast.error('Failed to delete note');
    }
  };

  const handleDeleteLead = async () => {
    try {
      await leadService.remove(id);
      toast.success('Lead deleted');
      navigate('/leads');
    } catch {
      toast.error('Failed to delete lead');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Lead Details">
        <div className="skeleton h-48 w-full rounded-2xl" />
      </DashboardLayout>
    );
  }

  if (!lead) return null;

  return (
    <DashboardLayout title="Lead Details">
      <Link to="/leads" className="text-sm text-primary hover:underline">&larr; Back to leads</Link>

      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="card-surface p-6">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{lead.name}</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">{lead.company || 'No company listed'}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-outline !py-1.5" onClick={() => setEditOpen(true)}>Edit</button>
                <button className="btn-danger !py-1.5" onClick={() => setDeleteOpen(true)}>Delete</button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-400 mb-1">Email</p>
                <p className="text-slate-700 dark:text-slate-200">{lead.email || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Phone</p>
                <p className="text-slate-700 dark:text-slate-200">{lead.phone || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Source</p>
                <p className="text-slate-700 dark:text-slate-200">{lead.source}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Priority</p>
                <PriorityBadge priority={lead.priority} />
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Assigned To</p>
                <p className="text-slate-700 dark:text-slate-200">{lead.assignedTo?.name || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Created</p>
                <p className="text-slate-700 dark:text-slate-200">{new Date(lead.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          <div className="card-surface p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Follow-up Notes</h3>

            <form onSubmit={handleAddNote} className="flex gap-2 mb-5">
              <input
                className="input-field"
                placeholder="Add a follow-up note…"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <button className="btn-primary shrink-0" disabled={addingNote}>
                {addingNote ? 'Adding…' : 'Add'}
              </button>
            </form>

            {lead.notes.length === 0 ? (
              <p className="text-sm text-slate-400">No notes yet — add the first follow-up above.</p>
            ) : (
              <ul className="space-y-4">
                {lead.notes.map((note) => (
                  <li key={note._id} className="flex gap-3 border-l-2 border-primary/40 pl-3">
                    <div className="flex-1">
                      <p className="text-sm text-slate-700 dark:text-slate-200">{note.text}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {note.author?.name || 'Unknown'} &middot; {new Date(note.date).toLocaleString()}
                      </p>
                    </div>
                    <button
                      className="text-xs text-danger hover:underline shrink-0"
                      onClick={() => setNoteToDelete(note._id)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="card-surface p-6 h-fit">
          <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Status</h3>
          <div className="mb-4"><StatusBadge status={lead.status} /></div>
          <div className="space-y-2">
            {LEAD_STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                className={`w-full text-left text-sm rounded-lg px-3 py-2 transition-colors ${
                  s === lead.status
                    ? 'bg-primary text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/40'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      <LeadFormModal open={editOpen} lead={lead} onClose={() => setEditOpen(false)} onSaved={fetchLead} />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this lead?"
        message="This will permanently remove this lead and all of its notes."
        onCancel={() => setDeleteOpen(false)}
        onConfirm={handleDeleteLead}
      />

      <ConfirmDialog
        open={!!noteToDelete}
        title="Delete this note?"
        message="This action cannot be undone."
        onCancel={() => setNoteToDelete(null)}
        onConfirm={handleDeleteNote}
      />
    </DashboardLayout>
  );
}
