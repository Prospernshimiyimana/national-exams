export function StatCardSkeleton() {
  return (
    <div className="h-36 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-950/5">
      <div className="h-4 w-24 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-5 h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-5 h-3 w-32 animate-pulse rounded-lg bg-slate-100" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-950/5">
      <div className="grid grid-cols-5 gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-3 animate-pulse rounded-lg bg-slate-200" />
        ))}
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, index) => (
          <div key={index} className="grid grid-cols-5 gap-4 px-5 py-4">
            {Array.from({ length: 5 }).map((__, cellIndex) => (
              <div
                key={cellIndex}
                className="h-4 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ExamCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-950/5">
      <div className="flex-1">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="h-6 w-16 animate-pulse rounded-md bg-emerald-50" />
          <div className="h-4 w-12 animate-pulse rounded-md bg-slate-200" />
        </div>
        <div className="h-6 w-full animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-5 grid gap-3">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 size-8 shrink-0 animate-pulse rounded-lg bg-slate-200" />
            <div className="flex-1">
              <div className="h-3 w-16 animate-pulse rounded-md bg-slate-200" />
              <div className="mt-1 h-4 w-24 animate-pulse rounded-md bg-slate-100" />
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="mt-0.5 size-8 shrink-0 animate-pulse rounded-lg bg-slate-200" />
            <div className="flex-1">
              <div className="h-3 w-12 animate-pulse rounded-md bg-slate-200" />
              <div className="mt-1 h-4 w-20 animate-pulse rounded-md bg-slate-100" />
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="mt-0.5 size-8 shrink-0 animate-pulse rounded-lg bg-slate-200" />
            <div className="flex-1">
              <div className="h-3 w-12 animate-pulse rounded-md bg-slate-200" />
              <div className="mt-1 h-4 w-24 animate-pulse rounded-md bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <div className="h-4 w-20 animate-pulse rounded-md bg-slate-200" />
        <div className="h-8 w-16 animate-pulse rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}
