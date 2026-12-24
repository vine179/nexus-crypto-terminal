"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  CircleDollarSign,
  Download,
  Layers,
  RefreshCw,
  Target,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui/PageHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { Pill } from "@/components/ui/StatusBadge";
import { ChartSkeleton, KpiRowSkeleton, PanelSkeleton, Skeleton } from "@/components/ui/Skeletons";
import { PortfolioChart } from "@/components/charts/PortfolioChart";
import { AllocationDonut } from "@/components/charts/AllocationDonut";
import { KPICardRow } from "@/components/dashboard/KPICards";
import { useUI } from "@/components/providers";
import { fetchPortfolio, fetchPortfolioSeries } from "@/lib/api/dashboard";
import { getBaseAssets } from "@/lib/mock-data";
import type { Holding, Metric, TimeRange } from "@/lib/types";
import {
  cn,
  downloadCsv,
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
  formatPrice,
  formatTokenAmount,
  trendTextClass,
} from "@/lib/utils";

const SECTOR_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "hsl(var(--chart-6))",
  "hsl(var(--muted-foreground))",
];

function buildMetrics(
  totalValue: number,
  totalPnl: number,
  totalPnlPercent: number,
  dayPnl: number,
  dayPnlPercent: number,
  cash: number,
  sparkline: number[],
): Metric[] {
  const cashSpark = [0.97, 0.982, 0.99, 0.986, 0.994, 1].map((factor) => cash * factor);
  return [
    {
      id: "pf-value",
      label: "Total portfolio value",
      value: totalValue,
      format: "currency",
      change: dayPnlPercent,
      changeLabel: "vs yesterday",
      trend: dayPnlPercent >= 0 ? "up" : "down",
      tone: "primary",
      sparkline,
      hint: "Cash + 7 marked-to-market positions",
      icon: "wallet",
    },
    {
      id: "pf-pnl",
      label: "Unrealized P&L",
      value: totalPnl,
      format: "currency",
      change: totalPnlPercent,
      changeLabel: "on total cost basis",
      trend: totalPnlPercent >= 0 ? "up" : "down",
      tone: totalPnlPercent >= 0 ? "success" : "danger",
      sparkline,
      hint: "Open positions only · before fees and tax",
      icon: "chart",
    },
    {
      id: "pf-day",
      label: "24h mark-to-market P&L",
      value: dayPnl,
      format: "currency",
      change: dayPnlPercent,
      changeLabel: "since yesterday's close",
      trend: dayPnlPercent >= 0 ? "up" : "down",
      tone: dayPnlPercent >= 0 ? "success" : "danger",
      sparkline: sparkline.slice(-12),
      hint: "Price movement · excludes new deposits",
      icon: "pulse",
    },
    {
      id: "pf-cash",
      label: "Cash & stablecoins",
      value: cash,
      format: "currency",
      change: (cash / totalValue) * 100,
      changeLabel: "of total portfolio weight",
      trend: "up",
      tone: "info",
      sparkline: cashSpark,
      hint: "USDC dry powder ready to deploy",
      icon: "layers",
    },
  ];
}

function pnlClass(value: number) {
  if (value > 0.005) return "text-success";
  if (value < -0.005) return "text-danger";
  return "text-muted-foreground";
}

function HoldingCells({
  holding,
  mobile = false,
}: {
  holding: Holding;
  mobile?: boolean;
}) {
  const pnlPositive = holding.pnl > 0.005;
  const pnlNegative = holding.pnl < -0.005;
  const pnlColor = pnlClass(holding.pnl);

  if (mobile) {
    return (
      <div className="p-3.5">
        <div className="flex items-start gap-3">
          <CoinIcon symbol={holding.symbol} color={holding.color} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/markets/${holding.symbol}`}
                className="font-mono text-sm font-semibold tracking-wide text-foreground hover:text-primary focus-visible:outline-none focus-visible:text-primary"
              >
                {holding.symbol}
              </Link>
              <span className="truncate text-xs text-muted-foreground">{holding.name}</span>
            </div>
            <p className="tabular mt-1 font-mono text-[11px] text-muted-foreground">
              {formatTokenAmount(holding.amount)} {holding.symbol} · avg {formatPrice(holding.avgCost)}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="tabular font-mono text-sm font-semibold text-foreground">
              {formatCurrency(holding.value, 2)}
            </p>
            <p className={cn("tabular mt-1 font-mono text-[11px] font-semibold", pnlColor)}>
              {pnlPositive ? "+" : ""}
              {formatCurrency(holding.pnl, 2)} ({formatPercent(holding.pnlPercent, 2)})
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/[0.07]">
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.min(100, holding.allocation)}%`, backgroundColor: holding.color }}
            />
          </div>
          <span className="tabular w-11 text-right font-mono text-[10px] text-muted-foreground">
            {holding.allocation.toFixed(1)}%
          </span>
        </div>
        {holding.symbol !== "USDC" ? (
          <div className="mt-3 flex items-center gap-3 border-t border-border/40 pt-2.5">
            <Link
              href={`/markets/${holding.symbol}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-primary transition-colors hover:bg-primary/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              Market
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href={`/trade?symbol=${holding.symbol}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              Trade
            </Link>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <>
      <td className="px-3 py-3">
        <div className="flex items-center gap-2.5">
          <CoinIcon symbol={holding.symbol} color={holding.color} size="sm" />
          <div className="min-w-0">
            <Link
              href={`/markets/${holding.symbol}`}
              className="font-mono text-[13px] font-semibold tracking-wide text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:text-primary"
            >
              {holding.symbol}
              <span className="font-normal text-muted-foreground">/USD</span>
            </Link>
            <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{holding.name}</p>
          </div>
        </div>
      </td>
      <td className="px-3 py-3 text-right">
        <span className="tabular font-mono text-xs text-foreground">{formatTokenAmount(holding.amount)}</span>
        <span className="ml-1 font-mono text-[10px] text-muted-foreground">{holding.symbol}</span>
      </td>
      <td className="px-3 py-3 text-right">
        <span className="tabular font-mono text-xs text-muted-foreground">{formatPrice(holding.avgCost)}</span>
      </td>
      <td className="px-3 py-3 text-right">
        <span className="tabular font-mono text-xs text-foreground">{formatPrice(holding.price)}</span>
      </td>
      <td className="px-3 py-3 text-right">
        <span className="tabular font-mono text-[13px] font-semibold text-foreground">
          {formatCurrency(holding.value, 2)}
        </span>
      </td>
      <td className="px-3 py-3 text-right">
        <div className={cn("inline-flex flex-col items-end font-mono", pnlColor)}>
          <span className="tabular inline-flex items-center gap-1 text-xs font-semibold">
            {pnlPositive ? (
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            ) : pnlNegative ? (
              <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
            ) : null}
            {pnlPositive ? "+" : ""}
            {formatCurrency(holding.pnl, 2)}
          </span>
          <span className="tabular mt-0.5 text-[10px]">{formatPercent(holding.pnlPercent, 2)}</span>
        </div>
      </td>
      <td className="px-3 py-3">
        <div className="flex items-center justify-end gap-2">
          <span className="tabular font-mono text-[11px] text-foreground">{holding.allocation.toFixed(1)}%</span>
          <span className="h-1.5 w-14 overflow-hidden rounded-full bg-foreground/[0.07]">
            <span
              className="block h-full rounded-full"
              style={{ width: `${Math.min(100, holding.allocation)}%`, backgroundColor: holding.color }}
            />
          </span>
        </div>
      </td>
    </>
  );
}

export function PortfolioPageView() {
  const { toast } = useUI();
  const [range, setRange] = useState<TimeRange>("30D");

  const portfolioQuery = useQuery({
    queryKey: ["portfolio"],
    queryFn: fetchPortfolio,
    staleTime: 30_000,
    refetchInterval: 90_000,
  });

  const seriesQuery = useQuery({
    queryKey: ["portfolio-series", range],
    queryFn: () => fetchPortfolioSeries(range),
    staleTime: 60_000,
  });

  const assets = useMemo(() => getBaseAssets(), []);
  const assetBySymbol = useMemo(() => new Map(assets.map((asset) => [asset.symbol, asset])), [assets]);

  const portfolio = portfolioQuery.data;
  const error = portfolioQuery.error instanceof Error ? portfolioQuery.error : null;
  const seriesError = seriesQuery.error instanceof Error ? seriesQuery.error : null;

  const sparkline = seriesQuery.data?.map((point) => point.value) ?? portfolio?.history.map((point) => point.value) ?? [];

  const metrics = useMemo(() => {
    if (!portfolio) return [];
    return buildMetrics(
      portfolio.totalValue,
      portfolio.totalPnl,
      portfolio.totalPnlPercent,
      portfolio.dayPnl,
      portfolio.dayPnlPercent,
      portfolio.cash,
      sparkline.length > 1 ? sparkline : portfolio.history.map((point) => point.value),
    );
  }, [portfolio, sparkline]);

  const sectorExposure = useMemo(() => {
    if (!portfolio) return [];
    const totals = new Map<string, number>();
    portfolio.holdings.forEach((holding) => {
      const sector =
        holding.symbol === "USDC" ? "Cash & stablecoins" : assetBySymbol.get(holding.symbol)?.category ?? "Other";
      totals.set(sector, (totals.get(sector) ?? 0) + holding.value);
    });
    return Array.from(totals.entries())
      .map(([sector, value]) => ({
        sector,
        value,
        percentage: (value / portfolio.totalValue) * 100,
      }))
      .sort((a, b) => b.value - a.value);
  }, [assetBySymbol, portfolio]);

  const insights = useMemo(() => {
    if (!portfolio || portfolio.holdings.length === 0) return [];
    const top = [...portfolio.holdings].sort((a, b) => b.value - a.value)[0];
    const best = [...portfolio.holdings].filter((h) => h.symbol !== "USDC").sort((a, b) => b.pnlPercent - a.pnlPercent)[0];
    const cashWeight = (portfolio.cash / portfolio.totalValue) * 100;
    return [
      {
        icon: Target,
        tone: "text-warning border-warning/30 bg-warning/10",
        title: "Concentration guardrail",
        body:
          top.allocation > 40
            ? `${top.symbol} is ${top.allocation.toFixed(1)}% of the portfolio — above the 40% single-asset guardrail. Consider trimming into strength.`
            : `${top.symbol} is the largest position at ${top.allocation.toFixed(1)}%, inside the 40% single-asset guardrail.`,
      },
      {
        icon: TrendingUp,
        tone: "text-success border-success/30 bg-success/10",
        title: "Leading performer",
        body: best
          ? `${best.symbol} leads on cost basis at ${formatPercent(best.pnlPercent, 2)} (${formatCurrency(best.pnl, 2)} unrealized).`
          : "No open positions yet.",
      },
      {
        icon: CircleDollarSign,
        tone: "text-info border-info/30 bg-info/10",
        title: "Dry powder",
        body: `Cash and stablecoins cover ${cashWeight.toFixed(1)}% of the book (${formatCompactCurrency(portfolio.cash)}). Size new entries to keep at least a 5% buffer.`,
      },
    ];
  }, [portfolio]);

  const exportHoldings = () => {
    if (!portfolio) return;
    downloadCsv(
      `nexus-holdings-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Ticker", "Name", "Amount", "Avg cost (USD)", "Last price (USD)", "Market value (USD)", "Unrealized P&L (USD)", "P&L %", "Weight %"],
      portfolio.holdings.map((holding) => [
        holding.symbol,
        holding.name,
        holding.amount,
        holding.avgCost,
        holding.price,
        holding.value,
        holding.pnl,
        holding.pnlPercent,
        holding.allocation,
      ]),
    );
    toast({
      title: "Holdings exported",
      description: `${portfolio.holdings.length} positions saved as CSV.`,
      variant: "success",
    });
  };

  const initialLoading = portfolioQuery.isLoading && !portfolio;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Portfolio command · Allocation & P&L"
        title={
          <>
            Your capital, <span className="text-gradient">engineered.</span>
          </>
        }
        description="See every position, its cost basis and its contribution to risk. Rebalance with intent, not guesswork."
      >
        <span
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-3.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          title="Simulated demo portfolio"
        >
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          Demo portfolio
        </span>
        <Link
          href="/trade"
          className="btn-sweep inline-flex h-11 items-center gap-2 rounded-xl border border-primary/45 bg-primary/10 px-4 text-xs font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <ArrowLeftRight className="h-4 w-4 btn-sweep-icon" aria-hidden="true" />
          Rebalance
        </Link>
      </PageHeader>

      {initialLoading ? (
        <div className="space-y-5 sm:space-y-6">
          <KpiRowSkeleton />
          <div className="grid min-w-0 gap-4 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-8">
              <Skeleton className="h-4 w-40" />
              <ChartSkeleton className="mt-4 h-[280px]" />
            </div>
            <div className="glass-panel rounded-3xl p-5 lg:col-span-4">
              <Skeleton className="mb-4 h-4 w-36" />
              <PanelSkeleton lines={6} />
            </div>
          </div>
          <div className="glass-panel rounded-3xl p-5">
            <Skeleton className="mb-4 h-4 w-36" />
            <PanelSkeleton lines={7} />
          </div>
        </div>
      ) : error && !portfolio ? (
        <GlassPanel className="p-5">
          <EmptyState
            icon={RefreshCw}
            title="Portfolio data is unavailable"
            description={error.message || "The portfolio service did not respond."}
            action={
              <button
                type="button"
                onClick={() => void portfolioQuery.refetch()}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            }
          />
        </GlassPanel>
      ) : portfolio ? (
        <>
          <KPICardRow metrics={metrics} />

          <div className="grid min-w-0 gap-4 lg:grid-cols-12">
            <Reveal delay={0.04} y={20} className="min-w-0 lg:col-span-7 xl:col-span-8">
              <PortfolioChart
                data={seriesQuery.data}
                range={range}
                onRangeChange={setRange}
                isLoading={seriesQuery.isLoading}
                error={seriesError}
                onRetry={() => void seriesQuery.refetch()}
                title="Portfolio value"
                subtitle="Simulated total value against a market benchmark · USD"
              />
            </Reveal>
            <Reveal delay={0.1} y={20} className="min-w-0 lg:col-span-5 xl:col-span-4">
              <AllocationDonut
                data={portfolio.allocation}
                total={portfolio.totalValue}
                title="Allocation map"
                subtitle="Every position weighted by market value"
                className="h-full"
              />
            </Reveal>
          </div>

          <Reveal y={20}>
            <GlassPanel hover className="min-w-0 p-4 sm:p-5">
              <SectionHeading
                icon={Wallet}
                eyebrow="Positions"
                title="Holdings"
                subtitle="Cost basis, mark-to-market value and unrealized profit or loss"
                action={
                  <>
                    <Pill tone="primary">{portfolio.holdings.length} positions</Pill>
                    <button
                      type="button"
                      onClick={exportHoldings}
                      className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.03] px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Export CSV
                    </button>
                  </>
                }
              />

              <div className="mt-4 overflow-hidden rounded-2xl border border-border/55">
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[840px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-border/55 bg-foreground/[0.028]">
                        {[
                          ["Asset", "left"],
                          ["Holdings", "right"],
                          ["Avg cost", "right"],
                          ["Last price", "right"],
                          ["Market value", "right"],
                          ["Unrealized P&L", "right"],
                          ["Weight", "right"],
                        ].map(([label, align]) => (
                          <th
                            key={label}
                            scope="col"
                            className={cn(
                              "whitespace-nowrap px-3 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground",
                              align === "right" ? "text-right" : "text-left",
                            )}
                          >
                            {label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {portfolio.holdings.map((holding) => (
                        <tr
                          key={holding.symbol}
                          className="border-b border-border/40 transition-colors hover:bg-foreground/[0.03]"
                        >
                          <HoldingCells holding={holding} />
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-foreground/[0.028]">
                        <td className="px-3 py-3 text-xs font-semibold text-foreground">Total</td>
                        <td colSpan={3} className="px-3 py-3 text-right font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                          Cost basis {formatCurrency(portfolio.totalCost, 2)}
                        </td>
                        <td className="tabular px-3 py-3 text-right font-mono text-[13px] font-bold text-foreground">
                          {formatCurrency(portfolio.totalValue, 2)}
                        </td>
                        <td className={cn("px-3 py-3 text-right font-mono text-xs font-semibold", pnlClass(portfolio.totalPnl))}>
                          {portfolio.totalPnl > 0 ? "+" : ""}
                          {formatCurrency(portfolio.totalPnl, 2)} ({formatPercent(portfolio.totalPnlPercent, 2)})
                        </td>
                        <td className="tabular px-3 py-3 text-right font-mono text-[11px] text-foreground">100.0%</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                <div className="divide-y divide-border/45 md:hidden">
                  {portfolio.holdings.map((holding) => (
                    <HoldingCells key={holding.symbol} holding={holding} mobile />
                  ))}
                </div>
              </div>
            </GlassPanel>
          </Reveal>

          <div className="grid min-w-0 gap-4 lg:grid-cols-2">
            <Reveal delay={0.04} y={18} className="min-w-0">
              <GlassPanel hover className="h-full p-4 sm:p-5">
                <SectionHeading
                  icon={Layers}
                  eyebrow="Exposure"
                  title="Sector concentration"
                  subtitle="How the book is distributed across market sectors"
                />
                <div className="mt-4 space-y-3.5 border-t border-border/45 pt-4">
                  {sectorExposure.map((item, index) => (
                    <div key={item.sector}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-[3px]"
                            style={{ backgroundColor: SECTOR_COLORS[index % SECTOR_COLORS.length] }}
                            aria-hidden="true"
                          />
                          <span className="truncate font-medium text-foreground">{item.sector}</span>
                        </span>
                        <span className="tabular shrink-0 font-mono text-[11px] text-muted-foreground">
                          {formatCompactCurrency(item.value)} ·{" "}
                          <span className="font-semibold text-foreground">{item.percentage.toFixed(1)}%</span>
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
                        <div
                          className="h-full rounded-full transition-[width] duration-700 ease-out"
                          style={{
                            width: `${Math.min(100, item.percentage)}%`,
                            backgroundColor: SECTOR_COLORS[index % SECTOR_COLORS.length],
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </GlassPanel>
            </Reveal>

            <Reveal delay={0.1} y={18} className="min-w-0">
              <GlassPanel hover className="h-full p-4 sm:p-5">
                <SectionHeading
                  icon={Target}
                  eyebrow="Portfolio coach"
                  title="Rebalance playbook"
                  subtitle="Three signals worth a look before your next order"
                />
                <ul className="mt-4 space-y-3 border-t border-border/45 pt-4">
                  {insights.map((insight) => (
                    <li key={insight.title} className="flex items-start gap-3">
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                          insight.tone,
                        )}
                        aria-hidden="true"
                      >
                        <insight.icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-foreground">{insight.title}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{insight.body}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-border/45 pt-3 text-[11px] leading-5 text-muted-foreground/80">
                  Playbook notes are generated from the simulated portfolio and are not financial advice.
                </p>
              </GlassPanel>
            </Reveal>
          </div>
        </>
      ) : null}

      <span className="sr-only" role="status" aria-live="polite">
        {initialLoading ? "Loading portfolio" : portfolio ? "Portfolio loaded" : ""}
      </span>
    </div>
  );
}
