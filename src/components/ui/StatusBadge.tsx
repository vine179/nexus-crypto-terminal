import type { ReactNode } from "react";
import type { Tone } from "@/lib/types";
import { cn, TONE_BG_SOFT } from "@/lib/utils";

interface StatusMeta {
  label: string;
  className: string;
  dot: string;
  pulse?: boolean;
}

const STATUS_META: Record<string, StatusMeta> = {
  live: { label: "Live", className: "border-success/30 bg-success/10 text-success", dot: "bg-success", pulse: true },
  volatile: { label: "Volatile", className: "border-warning/30 bg-warning/10 text-warning", dot: "bg-warning" },
  paused: { label: "Paused", className: "border-border bg-foreground/5 text-muted-foreground", dot: "bg-muted-foreground" },
  new: { label: "New", className: "border-info/30 bg-info/10 text-info", dot: "bg-info" },
  filled: { label: "Filled", className: "border-success/30 bg-success/10 text-success", dot: "bg-success" },
  open: { label: "Open", className: "border-primary/30 bg-primary/10 text-primary", dot: "bg-primary", pulse: true },
  partial: { label: "Partial", className: "border-warning/30 bg-warning/10 text-warning", dot: "bg-warning" },
  cancelled: { label: "Cancelled", className: "border-border bg-foreground/5 text-muted-foreground", dot: "bg-muted-foreground" },
  operational: { label: "Operational", className: "border-success/30 bg-success/10 text-success", dot: "bg-success" },
  degraded: { label: "Degraded", className: "border-warning/30 bg-warning/10 text-warning", dot: "bg-warning" },
  down: { label: "Down", className: "border-danger/30 bg-danger/10 text-danger", dot: "bg-danger" },
  online: { label: "Online", className: "border-success/30 bg-success/10 text-success", dot: "bg-success", pulse: true },
  syncing: { label: "Syncing", className: "border-info/30 bg-info/10 text-info", dot: "bg-info", pulse: true },
  buy: { label: "Buy", className: "border-success/30 bg-success/10 text-success", dot: "bg-success" },
  sell: { label: "Sell", className: "border-danger/30 bg-danger/10 text-danger", dot: "bg-danger" },
  active: { label: "Active", className: "border-success/30 bg-success/10 text-success", dot: "bg-success", pulse: true },
  overdue: { label: "Overdue", className: "border-danger/30 bg-danger/10 text-danger", dot: "bg-danger" },
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  className?: string;
  showDot?: boolean;
  pulse?: boolean;
}

/** Status badge: always uses both color and text so meaning is never color-only. */
export function StatusBadge({ status, label, className, showDot = true, pulse }: StatusBadgeProps) {
  const meta = STATUS_META[status.toLowerCase()] ?? {
    label: status,
    className: "border-border bg-foreground/5 text-muted-foreground",
    dot: "bg-muted-foreground",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
        meta.className,
        className,
      )}
    >
      {showDot ? (
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          {(pulse ?? meta.pulse) ? (
            <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-70", meta.dot)} />
          ) : null}
          <span className={cn("relative inline-flex h-1.5 w-1.5 rounded-full", meta.dot)} />
        </span>
      ) : null}
      {label ?? meta.label}
    </span>
  );
}

interface PillProps {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

export function Pill({ children, tone = "neutral", className }: PillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider",
        TONE_BG_SOFT[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
