import { LEAD_STATUSES, LEAD_SOURCES, LEAD_PRIORITIES } from '../utils/constants';

export default function LeadFilters({ filters, onChange }) {
  const update = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  return (
    <div className="flex flex-col sm:flex-row flex-wrap gap-3">
      <input
        className="input-field sm:max-w-xs"
        placeholder="Search name, email, company…"
        value={filters.search}
        onChange={(e) => update('search', e.target.value)}
      />
      <select className="input-field sm:max-w-[160px]" value={filters.status} onChange={(e) => update('status', e.target.value)}>
        <option value="">All statuses</option>
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <select className="input-field sm:max-w-[160px]" value={filters.source} onChange={(e) => update('source', e.target.value)}>
        <option value="">All sources</option>
        {LEAD_SOURCES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <select className="input-field sm:max-w-[150px]" value={filters.priority} onChange={(e) => update('priority', e.target.value)}>
        <option value="">All priorities</option>
        {LEAD_PRIORITIES.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>
      <select
        className="input-field sm:max-w-[170px]"
        value={`${filters.sortBy}:${filters.sortOrder}`}
        onChange={(e) => {
          const [sortBy, sortOrder] = e.target.value.split(':');
          onChange({ ...filters, sortBy, sortOrder });
        }}
      >
        <option value="createdAt:desc">Newest first</option>
        <option value="createdAt:asc">Oldest first</option>
        <option value="name:asc">Name A–Z</option>
        <option value="name:desc">Name Z–A</option>
        <option value="status:asc">Status</option>
        <option value="priority:desc">Priority</option>
      </select>
    </div>
  );
}
