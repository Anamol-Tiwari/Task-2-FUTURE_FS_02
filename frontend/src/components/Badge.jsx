import { STATUS_COLORS, PRIORITY_COLORS } from '../utils/constants';

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_COLORS[status] || 'bg-slate-500/15 text-slate-400'}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge ${PRIORITY_COLORS[priority] || 'bg-slate-500/15 text-slate-400'}`}>{priority}</span>;
}
