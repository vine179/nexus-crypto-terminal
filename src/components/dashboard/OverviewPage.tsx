"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeftRight, ArrowUpRight, RefreshCw, Wallet } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { KPICardRow } from "@/components/dashboard/KPICards";
import { MarketTicker } from "@/components/dashboard/MarketTicker";
import { ChartsSection } from "@/components/dashboard/ChartsSection";
import { DataTableSection } from "@/components/dashboard/DataTableSection";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import { CalendarWidget, MarketPulseCard, SystemStatus, TaskList } from "@/components/dashboard/Widgets";
import { fetchOverview } from "@/lib/api/dashboard";

export function OverviewPage() {
  const query = useQuery({
    queryKey: ["overview"],
    queryFn: fetchOverview,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  const data = query.data;
  const lastUpdated = data?.lastUpdated;
  const [mounted, setMounted] = useState(false);

  // Keep the first client render identical to the server output, then show live times.
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Command center · Live overview"
        title={
          <>
            Your portfolio, <span className="text-gradient">in orbit.</span>
          </>
        }
        description="Track performance, scan 10,000 markets and act on signals from one glass control room. Built for fast, confident decisions."
      >
        <span
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-3.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          title="Live-style data from a simulated demo feed"
        >
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          <span suppressHydrationWarning>
            {mounted && lastUpdated ? (
              <>
                Updated <RelativeTime timestamp={lastUpdated} tooltip={false} />
              </>
            ) : (
              "Syncing feed"
            )}
          </span>
        </span>
        <Link
          href="/portfolio"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <Wallet className="h-4 w-4" aria-hidden="true" />
          Portfolio
        </Link>
        <Link
          href="/trade"
          className="btn-sweep inline-flex h-11 items-center gap-2 rounded-xl border border-primary/45 bg-primary/10 px-4 text-xs font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <ArrowLeftRight className="h-4 w-4 btn-sweep-icon" aria-hidden="true" />
          New trade
          <ArrowUpRight className="h-3.5 w-3.5 btn-sweep-icon" aria-hidden="true" />
        </Link>
      </PageHeader>

      <Reveal y={14}>
        <MarketTicker />
      </Reveal>

      {query.isError && !data ? (
        <GlassPanel className="p-5">
          <EmptyState
            icon={RefreshCw}
            title="The command center did not load"
            description="The overview feed did not respond. Retry to fetch portfolio metrics, activity and widgets."
            action={
              <button
                type="button"
                onClick={() => void query.refetch()}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry overview
              </button>
            }
          />
        </GlassPanel>
      ) : (
        <KPICardRow metrics={data?.metrics} isLoading={query.isLoading && !data} />
      )}

      <ChartsSection />

      <Reveal y={20}>
        <DataTableSection />
      </Reveal>

      {query.isError && data ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/30 bg-warning/[0.08] px-4 py-3 text-xs text-warning">
          <span>Some overview widgets may be stale. The last refresh failed.</span>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-warning/35 bg-warning/10 px-3 font-semibold transition-colors hover:bg-warning/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-warning/60"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : null}

      <section aria-label="Activity and utility widgets" className="grid min-w-0 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Reveal delay={0.04} className="min-w-0 lg:col-span-2 xl:col-span-1">
          <ActivityFeed
            events={data?.activity}
            isLoading={query.isLoading}
            error={query.error instanceof Error ? query.error : null}
            onRetry={() => void query.refetch()}
            limit={7}
          />
        </Reveal>

        <Reveal delay={0.1} className="min-w-0">
          <div className="flex h-full flex-col gap-4">
            <MarketPulseCard />
            <TaskList initialTasks={data?.tasks} isLoading={query.isLoading} />
          </div>
        </Reveal>

        <Reveal delay={0.16} className="min-w-0">
          <div className="flex h-full flex-col gap-4">
            <SystemStatus services={data?.services} isLoading={query.isLoading} />
            <CalendarWidget events={data?.calendar} isLoading={query.isLoading} />
          </div>
        </Reveal>
      </section>
    </div>
  );
}
