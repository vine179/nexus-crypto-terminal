"use client";

import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Download,
  Layers,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui/PageHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Pill } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Reveal } from "@/components/ui/Reveal";
import { ChartSkeleton, KpiRowSkeleton, PanelSkeleton, Skeleton } from "@/components/ui/Skeletons";
import { ChartWrapper } from "@/components/charts/ChartWrapper";
import { ValueTooltip } from "@/components/charts/ChartTooltip";
import { KPICardRow } from "@/components/dashboard/KPICards";
import { useUI } from "@/components/providers";
import { fetchAnalytics } from "@/lib/api/dashboard";
import type { ChartDataPoint, MonthlyReturn, StrategyPerformance } from "@/lib/types";
import {
  cn,
  downloadCsv,
  formatCompactCurrency,
  formatCurrency,
  formatPercent,
} from "@/lib/utils";

const TONE_DOT: Record<StrategyPerformance["tone"], string> = {
  primary: "bg-primary",
  secondary: "bg-secondary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  neutral: "bg-muted-foreground",
};

function MonthlyReturnsChart({
  data,
  isLoading,
  error,
  onRetry,
}: {
  data?: MonthlyReturn[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}) {
  const reduce = useReducedMotion() ?? false;
  return (
    <ChartWrapper
      title="Monthly returns"
      subtitle="Strategy vs benchmark · net return by month"
      icon={BarChart3}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.length === 0}
      emptyTitle="No monthly returns yet"
      emptyDescription="Returns will appear after the first closed month of trading."
      headerAction={data && data.length > 0 ? <Pill tone="success">YTD +34.82%</Pill> : undefined}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-chart-1" aria-hidden="true" />
              Strategy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-chart-2" aria-hidden="true" />
              Benchmark
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
            Net of fees and funding
          </span>
        </div>
      }
    >
      <div className="h-[272px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={3} barCategoryGap="26%">
            <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.55} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              interval={0}
              tick={{ fontSize: 9 }}
            />
            <YAxis
              tickFormatter={(value) => `${Number(value)}%`}
              tickLine={false}
              axisLine={false}
              width={40}
              tickCount={5}
              tick={{ fontSize: 10 }}
            />
            <ReferenceLine y={0} stroke="hsl(var(--border))" strokeOpacity={0.9} />
            <Tooltip
              cursor={{ fill: "hsl(var(--foreground) / 0.045)" }}
              content={<ValueTooltip mode="percent" />}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
            />
            <Bar
              dataKey="strategy"
              name="Strategy"
              fill="hsl(var(--chart-1))"
              radius={[3, 3, 0, 0]}
              maxBarSize={10}
              isAnimationActive={!reduce}
              animationDuration={650}
            />
            <Bar
              dataKey="benchmark"
              name="Benchmark"
              fill="hsl(var(--chart-2))"
              radius={[3, 3, 0, 0]}
              maxBarSize={10}
              isAnimationActive={!reduce}
              animationDuration={650}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartWrapper>
  );
}

function HourlyPnlChart({
  data,
  isLoading,
  error,
  onRetry,
}: {
  data?: ChartDataPoint[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}) {
  const reduce = useReducedMotion() ?? false;
  const rawId = useId();
  const gradientId = `pnl-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const last = data && data.length > 0 ? data[data.length - 1].value : undefined;

  return (
    <ChartWrapper
      title="Intraday P&L path"
      subtitle="Cumulative simulated profit and loss by hour · USD"
      icon={Activity}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.length === 0}
      emptyTitle="No intraday P&L yet"
      emptyDescription="The intraday curve builds as simulated fills are booked."
      headerAction={
        last !== undefined ? (
          <Pill tone={last >= 0 ? "success" : "danger"}>
            {last >= 0 ? "+" : "−"}
            {formatCompactCurrency(Math.abs(last))}
          </Pill>
        ) : undefined
      }
    >
      <div className="h-[272px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.38} />
                <stop offset="70%" stopColor="hsl(var(--chart-1))" stopOpacity={0.07} />
                <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 6" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.55} />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              minTickGap={40}
              tickMargin={10}
              interval="preserveStartEnd"
              tick={{ fontSize: 10 }}
            />
            <YAxis
              orientation="right"
              tickLine={false}
              axisLine={false}
              width={54}
              tickCount={5}
              domain={["auto", "auto"]}
              tickFormatter={(value) => formatCompactCurrency(Number(value))}
              tick={{ fontSize: 10 }}
            />
            <Tooltip
              cursor={{ stroke: "hsl(var(--primary))", strokeOpacity: 0.4, strokeDasharray: "3 4" }}
              content={<ValueTooltip />}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              name="Cumulative P&L"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2.3}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "hsl(var(--background))", fill: "hsl(var(--chart-1))" }}
              isAnimationActive={!reduce}
              animationDuration={650}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartWrapper>
  );
}

function StrategyTable({ strategies }: { strategies: StrategyPerformance[] }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-border/50 md:block">
        <table className="w-full min-w-[520px] border-collapse text-left">
          <thead>
            <tr className="border-b border-border/55 bg-foreground/[0.028]">
              {["Strategy engine", "Trades", "Win rate", "Net P&L", "Sharpe"].map((label, index) => (
                <th
                  key={label}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground",
                    index >= 1 && "text-right",
                  )}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {strategies.map((strategy) => {
              const positive = strategy.pnl >= 0;
              return (
                <tr
                  key={strategy.name}
                  className="border-b border-border/40 transition-colors last:border-b-0 hover:bg-foreground/[0.03]"
                >
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2.5">
                      <span className={cn("h-2 w-2 shrink-0 rounded-full", TONE_DOT[strategy.tone])} aria-hidden="true" />
                      <span className="text-xs font-semibold text-foreground">{strategy.name}</span>
                    </span>
                  </td>
                  <td className="tabular px-3 py-3 text-right font-mono text-xs text-muted-foreground">
                    {strategy.trades}
                  </td>
                  <td className="px-3 py-3">
                    <span className="flex items-center justify-end gap-2">
                      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-foreground/[0.07]">
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${strategy.winRate}%` }}
                        />
                      </span>
                      <span className="tabular w-12 text-right font-mono text-[11px] font-semibold text-foreground">
                        {strategy.winRate.toFixed(1)}%
                      </span>
                    </span>
                  </td>
                  <td
                    className={cn(
                      "tabular px-3 py-3 text-right font-mono text-xs font-semibold",
                      positive ? "text-success" : "text-danger",
                    )}
                  >
                    <span className="inline-flex items-center justify-end gap-1">
                      {positive ? (
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {positive ? "+" : ""}
                      {formatCurrency(strategy.pnl, 2)}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Pill tone={strategy.sharpe >= 2 ? "success" : strategy.sharpe >= 1 ? "warning" : "danger"}>
                      {strategy.sharpe.toFixed(2)}
                    </Pill>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="space-y-2.5 md:hidden">
        {strategies.map((strategy) => {
          const positive = strategy.pnl >= 0;
          return (
            <li key={strategy.name} className="rounded-2xl border border-border/55 bg-foreground/[0.025] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2">
                  <span className={cn("h-2 w-2 shrink-0 rounded-full", TONE_DOT[strategy.tone])} aria-hidden="true" />
                  <span className="truncate text-xs font-semibold text-foreground">{strategy.name}</span>
                </span>
                <Pill tone={strategy.sharpe >= 2 ? "success" : strategy.sharpe >= 1 ? "warning" : "danger"}>
                  Sharpe {strategy.sharpe.toFixed(2)}
                </Pill>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border/45 pt-2.5">
                <div>
                  <dt className="hud-label !text-[9px]">Trades</dt>
                  <dd className="tabular mt-1 font-mono text-xs text-foreground">{strategy.trades}</dd>
                </div>
                <div>
                  <dt className="hud-label !text-[9px]">Win rate</dt>
                  <dd className="tabular mt-1 font-mono text-xs text-foreground">{strategy.winRate.toFixed(1)}%</dd>
                </div>
                <div className="text-right">
                  <dt className="hud-label !text-[9px]">Net P&L</dt>
                  <dd
                    className={cn(
                      "tabular mt-1 font-mono text-xs font-semibold",
                      positive ? "text-success" : "text-danger",
                    )}
                  >
                    {positive ? "+" : ""}
                    {formatCurrency(strategy.pnl, 2)}
                  </dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function AnalyticsPageView() {
  const { toast } = useUI();
  const query = useQuery({
    queryKey: ["analytics"],
    queryFn: fetchAnalytics,
    staleTime: 60_000,
    refetchInterval: 120_000,
  });

  const data = query.data;
  const error = query.error instanceof Error ? query.error : null;
  const initialLoading = query.isLoading && !data;

  const exportReport = () => {
    if (!data) return;
    downloadCsv(
      `nexus-analytics-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Month", "Strategy return %", "Benchmark return %"],
      data.monthlyReturns.map((row) => [row.month, row.strategy, row.benchmark]),
    );
    toast({
      title: "Analytics report exported",
      description: `${data.monthlyReturns.length} monthly return rows saved as CSV.`,
      variant: "success",
    });
  };

  const riskTiles = data
    ? [
        { label: "Sharpe ratio", value: data.risk.sharpe.toFixed(2), hint: "Return per unit of total risk", tone: "text-primary" },
        { label: "Sortino ratio", value: data.risk.sortino.toFixed(2), hint: "Return per unit of downside risk", tone: "text-success" },
        { label: "Max drawdown", value: `${data.risk.maxDrawdown.toFixed(2)}%`, hint: "Peak-to-trough decline", tone: "text-warning" },
        { label: "Volatility", value: `${data.risk.volatility.toFixed(1)}%`, hint: "Annualized, 90-day window", tone: "text-foreground" },
        { label: "Beta vs BTC", value: data.risk.beta.toFixed(2), hint: "Sensitivity to BTC moves", tone: "text-foreground" },
        { label: "VaR · 95%", value: `${data.risk.var95.toFixed(2)}%`, hint: "One-day value at risk", tone: "text-danger" },
      ]
    : [];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Performance lab · Attribution & risk"
        title={
          <>
            Know what <span className="text-gradient">drives returns.</span>
          </>
        }
        description="Strategy attribution, monthly edge and risk ratios for the simulated book. Read the numbers behind every decision before you size the next trade."
      >
        <span
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-3.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          title="Simulated performance data"
        >
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          90-day window
        </span>
        <button
          type="button"
          onClick={exportReport}
          disabled={!data}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/40 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export report
        </button>
      </PageHeader>

      {initialLoading ? (
        <div className="space-y-5 sm:space-y-6">
          <KpiRowSkeleton />
          <div className="grid min-w-0 gap-4 lg:grid-cols-12">
            <div className="glass-panel rounded-3xl p-5 lg:col-span-7">
              <Skeleton className="h-4 w-40" />
              <ChartSkeleton className="mt-4 h-[270px]" />
            </div>
            <div className="glass-panel rounded-3xl p-5 lg:col-span-5">
              <Skeleton className="h-4 w-40" />
              <ChartSkeleton className="mt-4 h-[270px]" />
            </div>
          </div>
          <div className="glass-panel rounded-3xl p-5">
            <Skeleton className="mb-4 h-4 w-44" />
            <PanelSkeleton lines={4} />
          </div>
        </div>
      ) : query.isError && !data ? (
        <GlassPanel className="p-5">
          <EmptyState
            icon={RefreshCw}
            title="Analytics are unavailable"
            description={error?.message || "The performance service did not respond."}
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
          <KPICardRow metrics={data.metrics} />

          <section aria-label="Return charts" className="grid min-w-0 gap-4 lg:grid-cols-12">
            <Reveal delay={0.04} y={20} className="min-w-0 lg:col-span-7">
              <MonthlyReturnsChart
                data={data.monthlyReturns}
                isLoading={query.isFetching && !data.monthlyReturns}
                error={error}
                onRetry={() => void query.refetch()}
              />
            </Reveal>
            <Reveal delay={0.1} y={20} className="min-w-0 lg:col-span-5">
              <HourlyPnlChart
                data={data.hourlyPnl}
                isLoading={query.isFetching && !data.hourlyPnl}
                error={error}
                onRetry={() => void query.refetch()}
              />
            </Reveal>
          </section>

          <section aria-label="Strategy attribution and risk" className="grid min-w-0 gap-4 lg:grid-cols-12">
            <Reveal delay={0.04} y={20} className="min-w-0 lg:col-span-8">
              <GlassPanel hover className="flex h-full min-w-0 flex-col p-4 sm:p-5">
                <SectionHeading
                  icon={Layers}
                  eyebrow="Attribution"
                  title="Strategy performance"
                  subtitle="Closed-trade results by strategy engine · simulated"
                  action={<Pill tone="primary">{data.strategies.length} engines</Pill>}
                />
                <div className="mt-4 flex-1 border-t border-border/45 pt-3">
                  {data.strategies.length === 0 ? (
                    <EmptyState
                      compact
                      icon={Layers}
                      title="No strategy results yet"
                      description="Closed trades will be attributed to a strategy engine here."
                    />
                  ) : (
                    <StrategyTable strategies={data.strategies} />
                  )}
                </div>
                <p className="mt-4 border-t border-border/45 pt-3 text-[11px] leading-5 text-muted-foreground/80">
                  P&amp;L is net of simulated fees and funding. Sharpe uses a 4.1% annualized risk-free rate.
                </p>
              </GlassPanel>
            </Reveal>

            <Reveal delay={0.1} y={20} className="min-w-0 lg:col-span-4">
              <GlassPanel hover className="flex h-full min-w-0 flex-col p-4 sm:p-5">
                <SectionHeading
                  icon={ShieldCheck}
                  eyebrow="Risk desk"
                  title="Risk ratios"
                  subtitle="Annualized, 90-day lookback window"
                  action={<Pill tone="info">Balanced posture</Pill>}
                />
                <div className="mt-4 grid flex-1 grid-cols-2 gap-3 border-t border-border/45 pt-4">
                  {riskTiles.map((tile) => (
                    <div
                      key={tile.label}
                      className="rounded-2xl border border-border/55 bg-foreground/[0.025] p-3 transition-colors hover:border-primary/25 hover:bg-foreground/[0.04]"
                    >
                      <p className="hud-label !text-[9px]">{tile.label}</p>
                      <p className={cn("tabular mt-2 font-mono text-xl font-bold leading-none", tile.tone)}>
                        {tile.value}
                      </p>
                      <p className="mt-2 text-[10px] leading-4 text-muted-foreground">{tile.hint}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-4 border-t border-border/45 pt-3 text-[11px] leading-5 text-muted-foreground/80">
                  Volatility is running below the 20% book ceiling with a 0.82 beta to BTC. Risk figures
                  are simulated and update when the feed refreshes.
                </p>
              </GlassPanel>
            </Reveal>
          </section>
        </>
      ) : null}

      <span className="sr-only" role="status" aria-live="polite">
        {initialLoading ? "Loading analytics" : data ? "Analytics loaded" : ""}
      </span>
    </div>
  );
}
