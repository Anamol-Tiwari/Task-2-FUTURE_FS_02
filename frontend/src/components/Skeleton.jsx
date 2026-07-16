export function SkeletonRow() {
  return (
    <tr className="border-b border-slate-200 dark:border-slate-700/50">
      {Array.from({ length: 6 }).map((_, i) => (
        <td key={i} className="py-4 px-4">
          <div className="skeleton h-4 w-full max-w-[120px]" />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonCard() {
  return (
    <div className="card-surface p-5 space-y-3">
      <div className="skeleton h-3 w-2/3" />
      <div className="skeleton h-7 w-1/3" />
    </div>
  );
}
