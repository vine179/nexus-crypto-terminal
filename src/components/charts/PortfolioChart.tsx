"use client";

import { useId, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import { Download, LineChart as LineChartIcon, Wallet } from "lucide-react";
import { ChartWrapper } from "@/components/charts/ChartWrapper";
import { DateRangeSelector } from "@/components/charts/DateRangeSelector";
import { ValueTooltip } from "@/components/charts/ChartTooltip";
import { useUI } from "@/components/providers";
import type { ChartDataPoint, TimeRange } from "@/lib/types";
import { cn, downloadCsv, formatCompactCurrency } from "@/lib/utils";

interface PortfolioChartProps {
  data?: ChartDataPoint[];
  range?: TimeRange;
  onRangeChange?: (range: TimeRange) => void;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  title?: string;
  subtitle?: string;
  benchmarkLabel?: string;
  benchmarkDefault?: boolean;
  exportName?: string;
  className?: string;
  bodyClassName?: string;
}

type ChartMode = "area" | "line";

/** Main portfolio / performance chart with range, series, type and export controls. */
export function PortfolioChart({
  data,
  range = "30D",
  onRangeChange,
  isLoading = false,
  error = null,
  onRetry,
  title = "Portfolio performance",
  subtitle = "Simulated portfolio value against a market benchmark · USD",
  benchmarkLabel = "Benchmark",
  benchmarkDefault = true,
  exportName = "nexus-portfolio-performance",
  className,
  bodyClassName,
}: PortfolioChartProps) {
  const reduce = useReducedMotion() ?? false;
  const { toast } = useUI();
  const [mode, setMode] = useState<ChartMode>("area");
  const [showBenchmark, setShowBenchmark] = useState(benchmarkDefault);
  const rawId = useId();
  const gradientId = `pf-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const benchmarkKey = data?.some((point) => typeof point.benchmark === "number") ?? false;

  const handleExport = () => {
    if (!data || data.length === 0) return;
    downloadCsv(
      `${exportName}.csv`,
      ["Time", "Portfolio value (USD)", `${benchmarkLabel} (USD)`],
      data.map((point) => [point.time, point.value, point.benchmark ?? ""]),
    );
    toast({
      title: "Chart data exported",
      description: `${data.length} rows saved as CSV.`,
      variant: "success",
    });
  };

  const toolbar = (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-chart-1 shadow-[0_0_8px_hsl(var(--chart-1)/0.6)]" aria-hidden="true" />
          Portfolio value
        </span>
        {benchmarkKey ? (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-chart-2" aria-hidden="true" />
            {benchmarkLabel}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {benchmarkKey ? (
          <button
            type="button"
            aria-pressed={showBenchmark}
            onClick={() => setShowBenchmark((previous) => !previous)}
            className={cn(
              "inline-flex h-11 items-center gap-2 rounded-xl border px-3 font-mono text-[10px] font-medium uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-8",
              showBenchmark
                ? "border-chart-2/45 bg-chart-2/10 text-chart-2"
                : "border-border/70 bg-foreground/[0.03] text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "h-0.5 w-3.5 border-t-2 border-dashed",
                showBenchmark ? "border-chart-2" : "border-muted-foreground",
              )}
              aria-hidden="true"
            />
            {benchmarkLabel}
          </button>
        ) : null}

        <div className="glass-inset inline-flex items-center gap-0.5 rounded-xl p-1" role="group" aria-label="Chart type">
          {(["area", "line"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              aria-pressed={mode === option}
              className={cn(
                "inline-flex h-11 items-center gap-1.5 rounded-lg px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-8",
                mode === option
                  ? "bg-primary/15 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.35)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <LineChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {option}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={!data || data.length === 0}
          aria-label="Export chart data as CSV"
          title="Export CSV"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-foreground/[0.03] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <ChartWrapper
      title={title}
      subtitle={subtitle}
      icon={Wallet}
      className={className}
      bodyClassName={bodyClassName}
      headerAction={
        onRangeChange && range ? <DateRangeSelector value={range} onChange={onRangeChange} /> : undefined
      }
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.length === 0}
      emptyTitle="No performance history yet"
      emptyDescription="Complete a trade or deposit funds to start building the portfolio curve."
    >
      {toolbar}
      <div className="h-[270px] w-full min-w-0 sm:h-[292px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.4} />
                <stop offset="70%" stopColor="hsl(var(--chart-1))" stopOpacity={0.08} />
                <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 6"
              vertical={false}
              stroke="hsl(var(--border))"
              strokeOpacity={0.55}
            />
            <XAxis
              dataKey="time"
              tickLine={false}
              axisLine={false}
              minTickGap={42}
              tickMargin={10}
              interval="preserveStartEnd"
              tick={{ fontSize: 10 }}
            />
            <YAxis
              orientation="right"
              tickLine={false}
              axisLine={false}
              width={56}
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
            {mode === "area" ? (
              <Area
                type="monotone"
                dataKey="value"
                name="Portfolio value"
                stroke="hsl(var(--chart-1))"
                strokeWidth={2.4}
                fill={`url(#${gradientId})`}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "hsl(var(--background))", fill: "hsl(var(--chart-1))" }}
                isAnimationActive={!reduce}
                animationDuration={700}
              />
            ) : (
              <Line
                type="monotone"
                dataKey="value"
                name="Portfolio value"
                stroke="hsl(var(--chart-1))"
                strokeWidth={2.4}
                dot={false}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "hsl(var(--background))", fill: "hsl(var(--chart-1))" }}
                isAnimationActive={!reduce}
                animationDuration={700}
              />
            )}
            {benchmarkKey && showBenchmark ? (
              <Line
                type="monotone"
                dataKey="benchmark"
                name={benchmarkLabel}
                stroke="hsl(var(--chart-2))"
                strokeWidth={1.7}
                strokeDasharray="5 5"
                dot={false}
                activeDot={{ r: 3, strokeWidth: 2, stroke: "hsl(var(--background))", fill: "hsl(var(--chart-2))" }}
                isAnimationActive={!reduce}
                animationDuration={700}
              />
            ) : null}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartWrapper>
  );
}
