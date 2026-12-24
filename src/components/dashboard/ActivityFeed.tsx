"use client";

import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpFromLine,
  BellRing,
  Cpu,
  Inbox,
  ListChecks,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import type { ActivityEvent } from "@/lib/types";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionHeading } from "@/components/ui/PageHeader";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelSkeleton } from "@/components/ui/Skeletons";
import { cn } from "@/lib/utils";

const TYPE_ICONS: Record<ActivityEvent["type"], LucideIcon> = {
  trade: ArrowLeftRight,
  alert: BellRing,
  deposit: ArrowDownToLine,
  withdrawal: ArrowUpFromLine,
  system: Cpu,
  order: ListChecks,
};

const SEVERITY_STYLES: Record<ActivityEvent["severity"], string> = {
  success: "border-success/30 bg-success/10 text-success",
  info: "border-info/30 bg-info/10 text-info",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-danger/30 bg-danger/10 text-danger",
  neutral: "border-border/70 bg-foreground/[0.04] text-muted-foreground",
};

export function ActivityItem({ event, isLast = false }: { event: ActivityEvent; isLast?: boolean }) {
  const Icon = TYPE_ICONS[event.type] ?? Activity;
  const style = SEVERITY_STYLES[event.severity] ?? SEVERITY_STYLES.neutral;
  return (
    <li className="relative flex gap-3 pb-4 last:pb-0">
      {!isLast ? (
        <span
          className="absolute bottom-0 left-[17.5px] top-10 w-px bg-gradient-to-b from-border/80 to-border/25"
          aria-hidden="true"
        />
      ) : null}
      <span
        className={cn(
          "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
          style,
        )}
        aria-hidden="true"
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <p className="text-[13px] font-semibold leading-5 text-foreground">{event.title}</p>
          {event.value ? (
            <span className="tabular shrink-0 font-mono text-[11px] font-semibold text-foreground/90">
              {event.value}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{event.detail}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
          <span>{event.actor}</span>
          <span aria-hidden="true">·</span>
          <RelativeTime timestamp={event.timestamp} className="normal-case tracking-normal" />
        </div>
      </div>
    </li>
  );
}

export function ActivityList({
  events,
  limit,
  className,
}: {
  events: ActivityEvent[];
  limit?: number;
  className?: string;
}) {
  const visible = typeof limit === "number" ? events.slice(0, limit) : events;
  if (visible.length === 0) {
    return (
      <EmptyState
        compact
        icon={Inbox}
        title="No activity yet"
        description="Fills, alerts and transfers will appear here as soon as they happen."
      />
    );
  }
  return (
    <ul className={cn("space-y-0", className)}>
      {visible.map((event, index) => (
        <ActivityItem key={event.id} event={event} isLast={index === visible.length - 1} />
      ))}
    </ul>
  );
}

interface ActivityFeedProps {
  events?: ActivityEvent[];
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  limit?: number;
  className?: string;
}

export function ActivityFeed({
  events,
  isLoading = false,
  error = null,
  onRetry,
  limit = 7,
  className,
}: ActivityFeedProps) {
  return (
    <GlassPanel hover className={cn("flex h-full min-w-0 flex-col p-4 sm:p-5", className)}>
      <SectionHeading
        icon={Activity}
        eyebrow="Live event stream"
        title="Recent activity"
        subtitle="Trades, alerts and system events as they happen"
        action={
          <Link
            href="/activity"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />
      <div className="mt-4 min-w-0 flex-1 border-t border-border/45 pt-4">
        {isLoading ? (
          <PanelSkeleton lines={6} />
        ) : error ? (
          <EmptyState
            compact
            icon={AlertTriangle}
            title="Activity feed unavailable"
            description={error.message || "The event stream did not respond."}
            action={
              onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              ) : null
            }
          />
        ) : (
          <ActivityList events={events ?? []} limit={limit} />
        )}
      </div>
    </GlassPanel>
  );
}
