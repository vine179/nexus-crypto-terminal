"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionHeading } from "@/components/ui/PageHeader";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Sparkline } from "@/components/ui/Sparkline";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelSkeleton } from "@/components/ui/Skeletons";
import { KPICardRow } from "@/components/dashboard/KPICards";
import { DataTableSection } from "@/components/dashboard/DataTableSection";
import { VolumeBarChart } from "@/components/charts/VolumeBarChart";
import { AllocationDonut } from "@/components/charts/AllocationDonut";
import { fetchMarketsOverview } from "@/lib/api/dashboard";
import type { LeaderboardRow } from "@/lib/types";
import {
  cn,
  formatCompactCurrency,
  formatNumber,
  formatPercent,
  formatPrice,
  trendTextClass,
} from "@/lib/utils";

function MoverList({
  title,
  eyebrow,
  subtitle,
  icon: Icon,
  tone,
  rows,
  isLoading,
  error,
  onRetry,
}: {
  title: string;
  eyebrow: string;
  subtitle: string;
  icon: LucideIcon;
  tone: "success" | "danger";
  rows?: LeaderboardRow[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}) {
  const positive = tone === "success";
  return (
    <GlassPanel hover className="flex h-full min-w-0 flex-col p-4 sm:p-5">
      <SectionHeading
        icon={Icon}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        action={
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
              positive
                ? "border-success/30 bg-success/10 text-success"
                : "border-danger/30 bg-danger/10 text-danger",
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", positive ? "bg-success" : "bg-danger")} aria-hidden="true" />
            {positive ? "Momentum" : "Pressure"}
          </span>
        }
      />
      <div className="mt-4 flex-1 border-t border-border/45 pt-2">
        {isLoading ? (
          <PanelSkeleton lines={5} />
        ) : error ? (
          <EmptyState
            compact
            icon={RefreshCw}
            title={`${title} unavailable`}
            description={error.message || "The market movers feed did not respond."}
            action={
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            }
          />
        ) : !rows || rows.length === 0 ? (
          <EmptyState
            compact
            icon={Icon}
            title={`No ${positive ? "gainers" : "losers"} to show`}
            description="The market feed returned no instruments for this list."
          />
        ) : (
          <ul className="-mx-2">
            {rows.map((row, index) => {
              const up = row.change24h >= 0;
              return (
                <li key={row.symbol}>
                  <Link
                    href={`/markets/${row.symbol}`}
                    className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-foreground/[0.035] focus-visible:outline-none focus-visible:bg-foreground/[0.05] focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    <span className="hidden w-4 shrink-0 font-mono text-[10px] text-muted-foreground/65 sm:inline">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <CoinIcon symbol={row.symbol} color={row.color} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[13px] font-semibold tracking-wide text-foreground transition-colors group-hover:text-primary">
                        {row.symbol}
                        <span className="font-normal text-muted-foreground">/USD</span>
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {row.name} · {formatCompactCurrency(row.marketCap)}
                      </span>
                    </span>
                    <span className="hidden h-9 w-[84px] shrink-0 md:block xl:hidden 2xl:block">
                      <Sparkline
                        data={row.sparkline}
                        color={up ? "hsl(var(--success))" : "hsl(var(--danger))"}
                        width={84}
                        height={36}
                        className="h-9"
                        ariaLabel={`7-day trend for ${row.symbol}`}
                      />
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="tabular block font-mono text-xs font-semibold text-foreground">
                        {formatPrice(row.price)}
                      </span>
                      <span
                        className={cn(
                          "tabular mt-0.5 inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold",
                          trendTextClass(row.change24h),
                        )}
                      >
                        {up ? (
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                        )}
                        {formatPercent(row.change24h)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </GlassPanel>
  );
}

export function MarketsPageView() {
  const query = useQuery({
    queryKey: ["markets-overview"],
    queryFn: fetchMarketsOverview,
    staleTime: 30_000,
    refetchInterval: 90_000,
  });

  const data = query.data;
  const error = query.error instanceof Error ? query.error : null;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Market intelligence · Global scan"
        title={
          <>
            The whole market, <span className="text-gradient">on one pane.</span>
          </>
        }
        description="Momentum, sector rotation and liquidity across 10,000 instruments. Find the movers before the crowd does."
      >
        <span
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-3.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          title="Simulated demo feed"
        >
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          {data ? `${formatNumber(10_000, 0)} instruments` : "Scanning market"}
        </span>
        <Link
          href="/trade"
          className="btn-sweep inline-flex h-11 items-center gap-2 rounded-xl border border-primary/45 bg-primary/10 px-4 text-xs font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          Trade now
          <ArrowUpRight className="h-3.5 w-3.5 btn-sweep-icon" aria-hidden="true" />
        </Link>
      </PageHeader>

      <KPICardRow metrics={data?.metrics} isLoading={query.isLoading && !data} />

      <section aria-label="Market flow and dominance" className="grid min-w-0 gap-4 lg:grid-cols-12">
        <Reveal delay={0.04} y={20} className="min-w-0 lg:col-span-7">
          <VolumeBarChart
            data={data?.sectors}
            isLoading={query.isLoading}
            error={error}
            onRetry={() => void query.refetch()}
            title="Sector capital flows"
            subtitle="Where money moved over the last 24 hours · USD millions"
          />
        </Reveal>
        <Reveal delay={0.1} y={20} className="min-w-0 lg:col-span-5">
          <AllocationDonut
            data={data?.dominance}
            total={data?.totalMarketCap ?? 0}
            title="Market dominance"
            subtitle="Share of tracked market cap across the largest assets"
            isLoading={query.isLoading}
            error={error}
            onRetry={() => void query.refetch()}
          />
        </Reveal>
      </section>

      <section aria-label="Top movers" className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Reveal delay={0.05} y={20} className="min-w-0">
          <MoverList
            title="Top gainers"
            eyebrow="24h momentum"
            subtitle="Strongest price performance over 24 hours"
            icon={TrendingUp}
            tone="success"
            rows={data?.gainers}
            isLoading={query.isLoading}
            error={error}
            onRetry={() => void query.refetch()}
          />
        </Reveal>
        <Reveal delay={0.11} y={20} className="min-w-0">
          <MoverList
            title="Top losers"
            eyebrow="24h pressure"
            subtitle="Weakest price performance over 24 hours"
            icon={TrendingDown}
            tone="danger"
            rows={data?.losers}
            isLoading={query.isLoading}
            error={error}
            onRetry={() => void query.refetch()}
          />
        </Reveal>
      </section>

      <Reveal y={20}>
        <DataTableSection />
      </Reveal>
    </div>
  );
}
