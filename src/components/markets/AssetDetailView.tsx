"use client";

import { useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Building2,
  ExternalLink,
  Globe,
  History,
  RefreshCw,
  SearchX,
  Star,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui/PageHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { StatusBadge, Pill } from "@/components/ui/StatusBadge";
import { Sparkline } from "@/components/ui/Sparkline";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { RelativeTime } from "@/components/ui/RelativeTime";
import {
  ChartSkeleton,
  KpiRowSkeleton,
  PanelSkeleton,
  Skeleton,
  TableSkeleton,
} from "@/components/ui/Skeletons";
import { AssetPriceChart } from "@/components/charts/AssetPriceChart";
import { OrderBookPanel } from "@/components/markets/OrderBookPanel";
import { useUI } from "@/components/providers";
import { fetchAssetDetail } from "@/lib/api/dashboard";
import { getAssetPreview } from "@/lib/mock-data";
import type { AssetDetail, RecentTrade, TimeRange } from "@/lib/types";
import {
  cn,
  formatCompact,
  formatCompactCurrency,
  formatPercent,
  formatPrice,
  formatTokenAmount,
  trendTextClass,
} from "@/lib/utils";

const SYMBOL_PATTERN = /^[A-Z0-9]{2,10}$/;

function TradeRow({ trade }: { trade: RecentTrade }) {
  return (
    <li className="grid grid-cols-[auto_1fr_1fr_auto] items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-foreground/[0.03]">
      <span
        className={cn(
          "inline-flex h-6 w-12 items-center justify-center rounded-md border font-mono text-[9px] font-semibold uppercase tracking-wider",
          trade.side === "buy"
            ? "border-success/25 bg-success/10 text-success"
            : "border-danger/25 bg-danger/10 text-danger",
        )}
      >
        {trade.side}
      </span>
      <span className="tabular font-mono text-[11px] font-medium text-foreground">{formatPrice(trade.price)}</span>
      <span className="tabular text-right font-mono text-[11px] text-muted-foreground">
        {formatTokenAmount(trade.amount)}
      </span>
      <RelativeTime
        timestamp={trade.timestamp}
        tooltip={false}
        className="text-right font-mono text-[10px] text-muted-foreground/75"
      />
    </li>
  );
}

export function AssetDetailView({ symbol }: { symbol: string }) {
  const validSymbol = SYMBOL_PATTERN.test(symbol);
  const preview = validSymbol ? getAssetPreview(symbol) : null;
  const { toast } = useUI();
  const [range, setRange] = useState<TimeRange>("7D");
  const [watchlisted, setWatchlisted] = useState(false);

  const query = useQuery({
    queryKey: ["asset-detail", symbol, range],
    queryFn: () => fetchAssetDetail(symbol, range),
    enabled: validSymbol,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  if (!validSymbol || !preview) {
    return (
      <div className="flex min-h-[62vh] items-center justify-center">
        <GlassPanel className="w-full max-w-xl p-6 text-center sm:p-8">
          <EmptyState
            icon={SearchX}
            title="That ticker is not valid"
            description="Market tickers use 2–10 letters or numbers, such as BTC, ETH or NOVA. Pick an instrument from the market scan instead."
            action={
              <Link
                href="/markets"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to markets
              </Link>
            }
          />
        </GlassPanel>
      </div>
    );
  }

  const data = query.data;
  const initialLoading = query.isLoading && !data;
  const chartLoading = query.isFetching;
  const error = query.isError ? (query.error instanceof Error ? query.error : new Error("The instrument feed did not respond.")) : null;
  const changePositive = preview.change24h >= 0;
  const sentiment = data?.sentiment ?? 50;
  const sentimentLabel = sentiment >= 70 ? "Greed" : sentiment >= 45 ? "Neutral" : "Fear";

  const handleWatchlist = () => {
    setWatchlisted((previous) => {
      const next = !previous;
      toast({
        title: next ? `${symbol} added to watchlist` : `${symbol} removed from watchlist`,
        description: next
          ? "You will see this instrument at the top of your scan when you filter by Watchlist."
          : "This demo stores watchlist changes for the current view only.",
        variant: next ? "success" : "info",
      });
      return next;
    });
  };

  const stats: { label: string; value: React.ReactNode }[] = data
    ? [
        { label: "Last price", value: formatPrice(data.price) },
        {
          label: "24h change",
          value: (
            <span className={cn("inline-flex items-center gap-1", trendTextClass(data.change24h))}>
              {data.change24h >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {formatPercent(data.change24h)}
            </span>
          ),
        },
        { label: "24h high", value: formatPrice(data.high24h) },
        { label: "24h low", value: formatPrice(data.low24h) },
        { label: "Market cap", value: formatCompactCurrency(data.marketCap) },
        { label: "24h volume", value: formatCompactCurrency(data.volume24h) },
        { label: "Circulating supply", value: formatCompact(data.circulatingSupply) },
        { label: "Sentiment", value: `${data.sentiment}/100` },
      ]
    : [];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow={`Market detail · ${preview.category} · Rank #${preview.rank}`}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <CoinIcon symbol={preview.symbol} color={preview.color} size="lg" className="shadow-glow" />
            <span className="font-mono tracking-tight">{preview.symbol}</span>
            <span className="font-mono text-xl font-medium text-muted-foreground sm:text-2xl">/USD</span>
            <StatusBadge status={preview.status} className="translate-y-0.5" />
          </span>
        }
        description={preview.description}
      >
        <Link
          href="/markets"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Markets
        </Link>
        <button
          type="button"
          onClick={handleWatchlist}
          aria-pressed={watchlisted}
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
            watchlisted
              ? "border-warning/45 bg-warning/10 text-warning"
              : "border-border/70 bg-foreground/[0.035] text-foreground hover:border-warning/40 hover:text-warning",
          )}
        >
          <Star className={cn("h-4 w-4", watchlisted && "fill-warning")} aria-hidden="true" />
          {watchlisted ? "On watchlist" : "Watchlist"}
        </button>
        <Link
          href={`/trade?symbol=${preview.symbol}`}
          className="btn-sweep inline-flex h-11 items-center gap-2 rounded-xl border border-primary/45 bg-primary/10 px-4 text-xs font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <ArrowLeftRight className="h-4 w-4 btn-sweep-icon" aria-hidden="true" />
          Trade {preview.symbol}
        </Link>
      </PageHeader>

      {initialLoading ? (
        <div className="space-y-5 sm:space-y-6">
          <KpiRowSkeleton count={4} />
          <div className="grid min-w-0 gap-4 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-8">
              <Skeleton className="h-4 w-36" />
              <ChartSkeleton className="mt-4 h-[300px]" />
            </div>
            <div className="glass-panel rounded-3xl p-5 lg:col-span-4">
              <Skeleton className="mb-4 h-4 w-32" />
              <PanelSkeleton lines={9} />
            </div>
          </div>
        </div>
      ) : error && !data ? (
        <GlassPanel className="p-5">
          <EmptyState
            icon={AlertTriangle}
            title={`${symbol} data is unavailable`}
            description={error.message}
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
        </GlassPanel>
      ) : data ? (
        <>
          {/* Stats strip */}
          <Reveal y={16}>
            <GlassPanel className="grid grid-cols-2 gap-x-4 gap-y-4 rounded-3xl p-4 sm:grid-cols-4 sm:p-5 xl:grid-cols-8">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className={cn(
                    "min-w-0",
                    index === 0 && "col-span-2 sm:col-span-1",
                  )}
                >
                  <p className="hud-label !text-[9px]">{stat.label}</p>
                  <p className="tabular mt-1.5 truncate font-mono text-sm font-semibold text-foreground">
                    {stat.value}
                  </p>
                </div>
              ))}
            </GlassPanel>
          </Reveal>

          {/* Chart + order book */}
          <div className="grid min-w-0 gap-4 lg:grid-cols-12">
            <Reveal delay={0.04} y={18} className="min-w-0 lg:col-span-8">
              <AssetPriceChart
                data={chartLoading ? undefined : data.series}
                symbol={symbol}
                range={range}
                onRangeChange={setRange}
                isLoading={chartLoading}
                error={error}
                onRetry={() => void query.refetch()}
              />
            </Reveal>
            <Reveal delay={0.1} y={18} className="min-w-0 lg:col-span-4">
              <OrderBookPanel orderBook={data.orderBook} price={data.price} />
            </Reveal>
          </div>

          {/* About + recent trades + profile */}
          <div className="grid min-w-0 gap-4 lg:grid-cols-12">
            <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
              <Reveal delay={0.02} y={18}>
                <GlassPanel hover className="p-4 sm:p-5">
                  <SectionHeading
                    icon={Building2}
                    eyebrow="Instrument profile"
                    title={`About ${data.name}`}
                    subtitle={`${data.category} · Rank #${data.rank} · ${data.symbol}/USD`}
                  />
                  <div className="mt-4 grid gap-5 border-t border-border/45 pt-4 md:grid-cols-[1.2fr_1fr]">
                    <div className="min-w-0">
                      <p className="text-sm leading-7 text-muted-foreground">{data.description}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Pill tone="primary">{data.category}</Pill>
                        <Pill tone={data.status === "live" ? "success" : data.status === "volatile" ? "warning" : "info"}>
                          {data.status}
                        </Pill>
                        <Pill tone="neutral">{data.website}</Pill>
                      </div>
                      {data.website !== "nexus.trade" ? (
                        <a
                          href={`https://${data.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                          <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                          Visit project site
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ) : null}
                    </div>

                    <div className="min-w-0 rounded-2xl border border-border/55 bg-foreground/[0.025] p-3.5">
                      <p className="hud-label mb-2.5">Sentiment gauge</p>
                      <div className="flex items-end justify-between gap-2">
                        <span className="text-2xl font-bold leading-none text-foreground">
                          {data.sentiment}
                          <span className="ml-1 font-mono text-xs font-medium text-muted-foreground">/100</span>
                        </span>
                        <Pill tone={data.sentiment >= 70 ? "warning" : data.sentiment >= 45 ? "info" : "danger"}>
                          {sentimentLabel}
                        </Pill>
                      </div>
                      <div className="relative mt-4 h-2 rounded-full bg-gradient-to-r from-danger via-warning to-success">
                        <span
                          className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-background bg-foreground shadow-glow-sm"
                          style={{ left: `${Math.max(3, Math.min(97, data.sentiment))}%` }}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-2 flex justify-between font-mono text-[9px] uppercase tracking-wider text-muted-foreground/70">
                        <span>Fear</span>
                        <span>Neutral</span>
                        <span>Greed</span>
                      </div>
                      <div className="mt-4 border-t border-border/50 pt-3">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-muted-foreground">7-day change</span>
                          <span className={cn("inline-flex items-center gap-1 font-mono font-semibold", trendTextClass(data.change7d))}>
                            {data.change7d >= 0 ? (
                              <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {formatPercent(data.change7d)}
                          </span>
                        </div>
                        <div className="mt-2 h-10">
                          <Sparkline
                            data={data.sparkline}
                            color={data.change7d >= 0 ? "hsl(var(--success))" : "hsl(var(--danger))"}
                            width={240}
                            height={40}
                            className="h-10"
                            ariaLabel={`7-day price trend for ${data.symbol}`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassPanel>
              </Reveal>

              <Reveal delay={0.06} y={18}>
                <GlassPanel hover className="p-4 sm:p-5">
                  <SectionHeading
                    icon={History}
                    eyebrow="Time and sales"
                    title="Recent trades"
                    subtitle="Latest simulated fills on this market"
                    action={
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                        {data.recentTrades.length} prints
                      </span>
                    }
                  />
                  <div className="mt-4 border-t border-border/45 pt-2">
                    <div className="hidden grid-cols-[auto_1fr_1fr_auto] gap-3 px-2 pb-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground/70 sm:grid">
                      <span>Side</span>
                      <span>Price</span>
                      <span className="text-right">Amount ({data.symbol})</span>
                      <span className="text-right">Time</span>
                    </div>
                    <ul>
                      {data.recentTrades.map((trade) => (
                        <TradeRow key={trade.id} trade={trade} />
                      ))}
                    </ul>
                  </div>
                </GlassPanel>
              </Reveal>
            </div>

            <Reveal delay={0.08} y={18} className="min-w-0 lg:col-span-4">
              <div className="flex h-full flex-col gap-4">
                <GlassPanel hover className="p-4 sm:p-5">
                  <SectionHeading
                    icon={Globe}
                    eyebrow="Key statistics"
                    title="Market profile"
                    subtitle="Supply, range and session data"
                  />
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 border-t border-border/45 pt-4">
                    {[
                      ["52-week high", formatPrice(data.high52w)],
                      ["52-week low", formatPrice(data.low52w)],
                      ["Max supply", data.maxSupply ? formatCompact(data.maxSupply) : "Uncapped"],
                      ["Circulating supply", formatCompact(data.circulatingSupply)],
                      ["Market rank", `#${data.rank}`],
                      ["Sector", data.category],
                    ].map(([label, value]) => (
                      <div key={label} className="min-w-0">
                        <dt className="hud-label !text-[9px]">{label}</dt>
                        <dd className="tabular mt-1 truncate font-mono text-xs font-semibold text-foreground">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </GlassPanel>

                <GlassPanel corners className="relative overflow-hidden p-4 sm:p-5">
                  <span
                    className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-primary/20 blur-3xl"
                    aria-hidden="true"
                  />
                  <div className="relative">
                    <p className="hud-label text-primary">Ready to act?</p>
                    <h2 className="mt-2 text-lg font-bold tracking-tight text-foreground">
                      Trade {symbol} in the terminal.
                    </h2>
                    <p className="mt-2 text-xs leading-6 text-muted-foreground">
                      Size the order, choose market or limit execution, and preview fees before you
                      submit. Orders in this demo stay in your session.
                    </p>
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <Link
                        href={`/trade?symbol=${symbol}`}
                        className="btn-sweep inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-primary/45 bg-primary/10 px-4 text-xs font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                      >
                        <ArrowLeftRight className="h-4 w-4 btn-sweep-icon" aria-hidden="true" />
                        Open trade ticket
                      </Link>
                      <button
                        type="button"
                        onClick={handleWatchlist}
                        aria-pressed={watchlisted}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border/75 bg-foreground/[0.035] px-4 text-xs font-semibold text-foreground transition-colors hover:border-warning/40 hover:text-warning focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                      >
                        <Star className={cn("h-4 w-4", watchlisted && "fill-warning text-warning")} aria-hidden="true" />
                        {watchlisted ? "Watching" : "Watch"}
                      </button>
                    </div>
                  </div>
                </GlassPanel>
              </div>
            </Reveal>
          </div>
        </>
      ) : null}

      {/* While range changes, keep accessibility status text for assistive tech. */}
      <span className="sr-only" role="status" aria-live="polite">
        {chartLoading ? `Loading ${symbol} chart for ${range}` : data ? `${symbol} data loaded` : ""}
      </span>
    </div>
  );
}
