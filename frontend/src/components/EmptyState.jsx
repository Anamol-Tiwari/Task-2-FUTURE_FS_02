export default function EmptyState({ title = 'Nothing here yet', message = '', action = null }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 py-16 px-6 text-center">
      <div className="text-3xl">🗂️</div>
      <p className="font-semibold text-slate-700 dark:text-slate-200">{title}</p>
      {message && <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">{message}</p>}
      {action}
    </div>
  );
}
