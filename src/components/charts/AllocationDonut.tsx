"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useReducedMotion } from "framer-motion";
import { PieChart as PieChartIcon } from "lucide-react";
import { ChartWrapper } from "@/components/charts/ChartWrapper";
import { AllocationTooltip } from "@/components/charts/ChartTooltip";
import type { AllocationSlice } from "@/lib/types";
import { cn, formatCompactCurrency, formatCurrency } from "@/lib/utils";

interface AllocationDonutProps {
  data?: AllocationSlice[];
  total: number;
  title?: string;
  subtitle?: string;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
}

/** Donut chart with a centred total and a labelled legend (never colour-only). */
export function AllocationDonut({
  data,
  total,
  title = "Portfolio allocation",
  subtitle = "Share of total portfolio value by asset",
  isLoading = false,
  error = null,
  onRetry,
  className,
  compact = false,
}: AllocationDonutProps) {
  const reduce = useReducedMotion() ?? false;

  return (
    <ChartWrapper
      title={title}
      subtitle={subtitle}
      icon={PieChartIcon}
      className={className}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.length === 0 || total <= 0}
      emptyTitle="No allocation yet"
      emptyDescription="Fund your account or add a position to see how your portfolio is distributed."
    >
      <div className={cn("relative mx-auto w-full max-w-[280px]", compact ? "h-[190px]" : "h-[214px] sm:h-[228px]")}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<AllocationTooltip total={total} />} wrapperStyle={{ outline: "none", zIndex: 20 }} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="64%"
              outerRadius="90%"
              paddingAngle={2.5}
              cornerRadius={4}
              stroke="hsl(var(--background))"
              strokeWidth={2}
              isAnimationActive={!reduce}
              animationDuration={700}
            >
              {(data ?? []).map((slice) => (
                <Cell key={slice.symbol} fill={slice.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="hud-label mb-1 text-[9px]">Total value</span>
          <span className="tabular text-xl font-bold tracking-tight text-foreground sm:text-[1.4rem]">
            {formatCompactCurrency(total)}
          </span>
          <span className="mt-0.5 font-mono text-[10px] text-muted-foreground">
            {data?.length ?? 0} assets
          </span>
        </div>
      </div>

      <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 min-[400px]:grid-cols-2">
        {(data ?? []).map((slice) => (
          <li key={slice.symbol} className="flex min-w-0 items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: slice.color }}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
              <span className="font-medium text-foreground">{slice.symbol === "OTHER" ? "Other" : slice.symbol}</span>{" "}
              <span className="hidden sm:inline">· {slice.name}</span>
            </span>
            <span
              className="tabular shrink-0 font-mono text-[11px] font-medium text-foreground"
              title={`${formatCurrency(slice.value, 2)} · ${slice.percentage.toFixed(2)}%`}
            >
              {slice.percentage.toFixed(1)}%
            </span>
          </li>
        ))}
      </ul>
    </ChartWrapper>
  );
}
