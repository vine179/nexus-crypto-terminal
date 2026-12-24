import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden="true" />;
}

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex h-full min-h-[240px] w-full flex-col justify-end gap-3", className)} aria-hidden="true">
      <div className="flex flex-1 items-end gap-2 px-1">
        {[34, 52, 44, 66, 58, 74, 62, 86, 70, 92, 80, 100].map((height, index) => (
          <div key={index} className="flex-1 overflow-hidden rounded-t-md bg-foreground/[0.05]">
            <div className="skeleton h-full w-full rounded-t-md" style={{ height: `${height}%`, marginTop: `${100 - height}%` }} />
          </div>
        ))}
      </div>
      <div className="flex justify-between gap-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-2.5 w-10" />
        ))}
      </div>
    </div>
  );
}

export function KpiRowSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="glass-panel rounded-3xl p-5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
          <Skeleton className="mt-5 h-9 w-40" />
          <div className="mt-4 flex items-end justify-between gap-4">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-10 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 7 }: { rows?: number }) {
  return (
    <div className="space-y-2.5" aria-hidden="true">
      <Skeleton className="h-11 w-full rounded-xl" />
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 px-1 py-2">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-2.5 w-32" />
          </div>
          <Skeleton className="hidden h-3.5 w-20 sm:block" />
          <Skeleton className="hidden h-6 w-16 rounded-full md:block" />
          <Skeleton className="h-3.5 w-16" />
        </div>
      ))}
    </div>
  );
}

export function PanelSkeleton({ className, lines = 4 }: { className?: string; lines?: number }) {
  return (
    <div className={cn("space-y-3", className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-2.5 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <KpiRowSkeleton />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
          <Skeleton className="h-4 w-40" />
          <ChartSkeleton />
        </div>
        <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
          <Skeleton className="h-4 w-36" />
          <ChartSkeleton />
        </div>
      </div>
      <div className="glass-panel rounded-3xl p-5">
        <Skeleton className="mb-5 h-4 w-44" />
        <TableSkeleton rows={8} />
      </div>
    </div>
  );
}
