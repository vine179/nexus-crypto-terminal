"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import { Layers } from "lucide-react";
import { ChartWrapper } from "@/components/charts/ChartWrapper";
import { ValueTooltip } from "@/components/charts/ChartTooltip";
import type { SectorFlow } from "@/lib/types";
import { cn, formatNumber } from "@/lib/utils";

interface VolumeBarChartProps {
  data?: SectorFlow[];
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  title?: string;
  subtitle?: string;
  className?: string;
}

/** Grouped bar chart comparing sector inflows and outflows. */
export function VolumeBarChart({
  data,
  isLoading = false,
  error = null,
  onRetry,
  title = "Capital flow by sector",
  subtitle = "Inflow vs outflow over the last 24 hours · USD millions",
  className,
}: VolumeBarChartProps) {
  const reduce = useReducedMotion() ?? false;
  const net = data?.reduce((sum, item) => sum + item.net, 0) ?? 0;

  return (
    <ChartWrapper
      title={title}
      subtitle={subtitle}
      icon={Layers}
      className={className}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.length === 0}
      emptyTitle="No sector flow to show"
      emptyDescription="Capital flows appear when trades settle across tracked sectors."
      headerAction={
        data && data.length > 0 ? (
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
              net >= 0
                ? "border-success/30 bg-success/10 text-success"
                : "border-danger/30 bg-danger/10 text-danger",
            )}
          >
            Net {net >= 0 ? "+" : "−"}${formatNumber(Math.abs(net), 0)}M
          </span>
        ) : undefined
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-chart-1" aria-hidden="true" />
              Inflow
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-chart-2" aria-hidden="true" />
              Outflow
            </span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
            Simulated flow model
          </span>
        </div>
      }
    >
      <div className="h-[246px] w-full min-w-0 sm:h-[262px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={3} barCategoryGap="24%">
            <CartesianGrid
              strokeDasharray="3 6"
              vertical={false}
              stroke="hsl(var(--border))"
              strokeOpacity={0.55}
            />
            <XAxis
              dataKey="sector"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              interval={0}
              tick={{ fontSize: 10 }}
            />
            <YAxis
              tickFormatter={(value) => `$${Number(value)}M`}
              tickLine={false}
              axisLine={false}
              width={46}
              tickCount={5}
              tick={{ fontSize: 10 }}
            />
            <Tooltip
              cursor={{ fill: "hsl(var(--foreground) / 0.045)" }}
              content={<ValueTooltip mode="millions" />}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
            />
            <Bar
              dataKey="inflow"
              name="Inflow"
              fill="hsl(var(--chart-1))"
              radius={[4, 4, 0, 0]}
              maxBarSize={11}
              isAnimationActive={!reduce}
              animationDuration={650}
            />
            <Bar
              dataKey="outflow"
              name="Outflow"
              fill="hsl(var(--chart-2))"
              radius={[4, 4, 0, 0]}
              maxBarSize={11}
              isAnimationActive={!reduce}
              animationDuration={650}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartWrapper>
  );
}
