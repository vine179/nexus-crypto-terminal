"use client";

import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  Bell,
  BellRing,
  CheckCheck,
  Download,
  Inbox,
  RefreshCw,
  Search,
  SearchX,
  X,
  type LucideIcon,
} from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui/PageHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pill } from "@/components/ui/StatusBadge";
import { Reveal } from "@/components/ui/Reveal";
import { PanelSkeleton } from "@/components/ui/Skeletons";
import { ActivityList } from "@/components/dashboard/ActivityFeed";
import { useUI } from "@/components/providers";
import { fetchActivityFeed } from "@/lib/api/dashboard";
import type { ActivityEvent, OverviewData } from "@/lib/types";
import { cn, downloadCsv, formatFullDate, formatNumber } from "@/lib/utils";

type FilterId = "all" | "trade" | "order" | "alert" | "transfers" | "system";

const FILTERS: { id: FilterId; label: string; types: ActivityEvent["type"][] | null }[] = [
  { id: "all", label: "All events", types: null },
  { id: "trade", label: "Trades", types: ["trade"] },
  { id: "order", label: "Orders", types: ["order"] },
  { id: "alert", label: "Alerts", types: ["alert"] },
  { id: "transfers", label: "Transfers", types: ["deposit", "withdrawal"] },
  { id: "system", label: "System", types: ["system"] },
];

const SEVERITY_ROWS: { key: ActivityEvent["severity"]; label: string; bar: string; text: string }[] = [
  { key: "success", label: "Success", bar: "bg-success", text: "text-success" },
  { key: "info", label: "Info", bar: "bg-info", text: "text-info" },
  { key: "warning", label: "Warning", bar: "bg-warning", text: "text-warning" },
  { key: "danger", label: "Critical", bar: "bg-danger", text: "text-danger" },
  { key: "neutral", label: "Neutral", bar: "bg-muted-foreground", text: "text-muted-foreground" },
];

const ALERT_RULES: { id: string; label: string; hint: string; icon: LucideIcon; defaultOn: boolean }[] = [
  { id: "price", label: "Price alerts", hint: "Levels you set on watched instruments", icon: BellRing, defaultOn: true },
  { id: "fills", label: "Order fills", hint: "Filled, partial and cancelled orders", icon: Activity, defaultOn: true },
  { id: "risk", label: "Risk notices", hint: "Volatility and concentration warnings", icon: AlertTriangle, defaultOn: true },
  { id: "system", label: "System incidents", hint: "Degraded services and settlement delays", icon: RefreshCw, defaultOn: false },
  { id: "reports", label: "Weekly report", hint: "Performance digest every Monday", icon: Download, defaultOn: true },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
    >
      <span
        className={cn(
          "relative flex h-7 w-12 items-center rounded-full border transition-colors duration-200",
          checked ? "border-primary/50 bg-primary/25" : "border-border/80 bg-foreground/[0.07]",
        )}
      >
        <span
          className={cn(
            "absolute left-1 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full shadow transition-transform duration-200",
            checked ? "translate-x-5 bg-primary" : "translate-x-0 bg-muted-foreground",
          )}
          aria-hidden="true"
        />
      </span>
    </button>
  );
}

export function ActivityPageView() {
  const { toast, unreadCount, setUnreadCount } = useUI();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterId>("all");
  const [search, setSearch] = useState("");
  const [rules, setRules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ALERT_RULES.map((rule) => [rule.id, rule.defaultOn])),
  );

  const query = useQuery({
    queryKey: ["activity-feed"],
    queryFn: fetchActivityFeed,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const events = query.data ?? [];
  const error = query.error instanceof Error ? query.error : null;
  const initialLoading = query.isLoading && !query.data;

  const filterCounts = useMemo(() => {
    const counts: Record<FilterId, number> = {
      all: events.length,
      trade: 0,
      order: 0,
      alert: 0,
      transfers: 0,
      system: 0,
    };
    events.forEach((event) => {
      if (event.type === "trade") counts.trade += 1;
      else if (event.type === "order") counts.order += 1;
      else if (event.type === "alert") counts.alert += 1;
      else if (event.type === "deposit" || event.type === "withdrawal") counts.transfers += 1;
      else if (event.type === "system") counts.system += 1;
    });
    return counts;
  }, [events]);

  const activeFilter = FILTERS.find((item) => item.id === filter) ?? FILTERS[0];

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return events.filter((event) => {
      if (activeFilter.types && !activeFilter.types.includes(event.type)) return false;
      if (!term) return true;
      return (
        event.title.toLowerCase().includes(term) ||
        event.detail.toLowerCase().includes(term) ||
        event.actor.toLowerCase().includes(term) ||
        (event.value ?? "").toLowerCase().includes(term)
      );
    });
  }, [activeFilter, events, search]);

  const severitySummary = useMemo(() => {
    return SEVERITY_ROWS.map((row) => ({
      ...row,
      count: events.filter((event) => event.severity === row.key).length,
    }));
  }, [events]);
  const maxSeverity = Math.max(1, ...severitySummary.map((row) => row.count));

  const hasActiveFilters = filter !== "all" || search.trim().length > 0;
  const clearFilters = () => {
    setFilter("all");
    setSearch("");
  };

  const markAllRead = () => {
    setUnreadCount(0);
    queryClient.setQueryData<OverviewData>(["overview"], (previous) =>
      previous
        ? { ...previous, notifications: previous.notifications.map((item) => ({ ...item, read: true })) }
        : previous,
    );
    toast({
      title: "All notifications marked as read",
      description: "Your unread counter is back to zero.",
      variant: "success",
    });
  };

  const exportEvents = () => {
    if (filtered.length === 0) {
      toast({
        title: "Nothing to export",
        description: "Adjust the event filter or clear your search first.",
        variant: "warning",
      });
      return;
    }
    downloadCsv(
      `nexus-activity-${new Date().toISOString().slice(0, 10)}.csv`,
      ["ID", "Type", "Title", "Detail", "Actor", "Value", "Severity", "Timestamp"],
      filtered.map((event) => [
        event.id,
        event.type,
        event.title,
        event.detail,
        event.actor,
        event.value ?? "",
        event.severity,
        formatFullDate(event.timestamp),
      ]),
    );
    toast({
      title: "Activity exported",
      description: `${formatNumber(filtered.length, 0)} events saved as CSV.`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Event stream · Alerts & audit trail"
        title={
          <>
            Every move, <span className="text-gradient">on the record.</span>
          </>
        }
        description="Fills, transfers, alerts and system notices in one chronological stream. Filter by event type to zoom in on what changed and why."
      >
        <span
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-3.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          title="Simulated event stream"
        >
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          {events.length > 0 ? `${events.length} events` : "Listening"}
        </span>
        <button
          type="button"
          onClick={exportEvents}
          disabled={initialLoading}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </button>
      </PageHeader>

      <div className="grid min-w-0 gap-4 lg:grid-cols-12">
        <Reveal delay={0.04} y={20} className="min-w-0 lg:col-span-8">
          <GlassPanel hover className="flex h-full min-w-0 flex-col p-4 sm:p-5">
            <SectionHeading
              icon={Activity}
              eyebrow="Chronological stream"
              title="All events"
              subtitle={
                query.data
                  ? `${formatNumber(filtered.length, 0)} of ${formatNumber(events.length, 0)} events · simulated live feed`
                  : "Loading the event stream"
              }
              action={<Pill tone="success">Live</Pill>}
            />

            <div className="mt-4 flex flex-col gap-2.5 border-t border-border/45 pt-4">
              <div
                role="tablist"
                aria-label="Filter events by type"
                className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
              >
                {FILTERS.map((item) => {
                  const active = filter === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(item.id)}
                      className={cn(
                        "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9",
                        active
                          ? "border-primary/45 bg-primary/12 text-primary"
                          : "border-border/70 bg-foreground/[0.025] text-muted-foreground hover:border-border hover:text-foreground",
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "tabular rounded-full px-1.5 py-0.5 font-mono text-[10px]",
                          active ? "bg-primary/15 text-primary" : "bg-foreground/[0.06] text-muted-foreground",
                        )}
                      >
                        {filterCounts[item.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-[300px]">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search events, actors or values…"
                    aria-label="Search events"
                    className="glass-inset h-11 w-full rounded-xl pl-9 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25"
                  />
                  {search ? (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear event search"
                      className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex h-11 shrink-0 items-center gap-1.5 self-start rounded-xl px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9 sm:self-auto"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Clear filters
                  </button>
                ) : (
                  <span className="hidden font-mono text-[10px] uppercase tracking-wider text-muted-foreground/65 sm:inline">
                    Newest first · relative times update live
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 flex-1 border-t border-border/45 pt-4">
              {initialLoading ? (
                <PanelSkeleton lines={9} />
              ) : error && !query.data ? (
                <EmptyState
                  icon={AlertTriangle}
                  title="The event stream did not load"
                  description={error.message || "The activity service did not respond."}
                  action={
                    <button
                      type="button"
                      onClick={() => void query.refetch()}
                      className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Retry
                    </button>
                  }
                />
              ) : filtered.length === 0 ? (
                <EmptyState
                  icon={hasActiveFilters ? SearchX : Inbox}
                  title={hasActiveFilters ? "No events match these filters" : "No activity yet"}
                  description={
                    hasActiveFilters
                      ? "Try a different event type, search term, or clear the filters to see the full stream."
                      : "Trades, alerts and system events will appear here as soon as they happen."
                  }
                  action={
                    hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={clearFilters}
                        className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        Clear filters
                      </button>
                    ) : undefined
                  }
                />
              ) : (
                <ActivityList events={filtered} />
              )}
            </div>

            {query.data && !initialLoading ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/45 pt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/65">
                <span>Showing {filtered.length} events</span>
                <span>{filter === "all" ? "All event types" : activeFilter.label}</span>
              </div>
            ) : null}
          </GlassPanel>
        </Reveal>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
          <Reveal delay={0.1} y={20} className="min-w-0">
            <GlassPanel hover className="p-4 sm:p-5">
              <SectionHeading
                icon={Bell}
                eyebrow="Signal digest"
                title="Event mix"
                subtitle="Severity distribution across all recorded events"
              />
              <div className="mt-4 space-y-3 border-t border-border/45 pt-4">
                {initialLoading
                  ? null
                  : severitySummary.map((row) => (
                      <div key={row.key}>
                        <div className="flex items-center justify-between gap-3 text-xs">
                          <span className={cn("inline-flex items-center gap-2 font-medium", row.text)}>
                            <span className={cn("h-1.5 w-1.5 rounded-full", row.bar)} aria-hidden="true" />
                            {row.label}
                          </span>
                          <span className="tabular font-mono text-[11px] text-muted-foreground">
                            {row.count} event{row.count === 1 ? "" : "s"}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                          <div
                            className={cn("h-full rounded-full transition-[width] duration-700", row.bar)}
                            style={{ width: `${(row.count / maxSeverity) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                {initialLoading ? <PanelSkeleton lines={4} /> : null}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-border/55 bg-foreground/[0.025] p-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-secondary/30 bg-secondary/10 text-secondary">
                    <BellRing className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-foreground">Unread notifications</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {unreadCount > 0 ? `${unreadCount} waiting for review` : "Inbox is clear"}
                    </p>
                  </div>
                </div>
                <span className="tabular shrink-0 rounded-full border border-secondary/35 bg-secondary/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-secondary">
                  {unreadCount}
                </span>
              </div>

              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck className="h-4 w-4" aria-hidden="true" />
                {unreadCount === 0 ? "All caught up" : "Mark all notifications read"}
              </button>
            </GlassPanel>
          </Reveal>

          <Reveal delay={0.16} y={20} className="min-w-0 flex-1">
            <GlassPanel hover className="flex h-full flex-col p-4 sm:p-5">
              <SectionHeading
                icon={BellRing}
                eyebrow="Alert routing"
                title="What reaches you"
                subtitle="Choose which event types trigger a notification"
              />
              <ul className="mt-4 flex-1 space-y-1 border-t border-border/45 pt-3">
                {ALERT_RULES.map((rule) => (
                  <li
                    key={rule.id}
                    className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition-colors hover:bg-foreground/[0.03]"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-foreground/[0.03] text-muted-foreground"
                      aria-hidden="true"
                    >
                      <rule.icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-foreground">{rule.label}</p>
                      <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{rule.hint}</p>
                    </div>
                    <Toggle
                      checked={Boolean(rules[rule.id])}
                      onChange={(next) => setRules((previous) => ({ ...previous, [rule.id]: next }))}
                      label={`${rule.label} notifications`}
                    />
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/45 pt-3">
                <span className="hud-label !text-[9px]">Channels</span>
                <Pill tone="primary">In-app</Pill>
                <Pill tone="success">Email</Pill>
                <Pill tone="info">Webhook</Pill>
              </div>
              <p className="mt-2 text-[10px] leading-4 text-muted-foreground/75">
                Routing changes apply to this demo session only.
              </p>
            </GlassPanel>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
