"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "framer-motion";
import { CandlestickChart } from "lucide-react";
import { ChartWrapper } from "@/components/charts/ChartWrapper";
import { DateRangeSelector } from "@/components/charts/DateRangeSelector";
import { ValueTooltip } from "@/components/charts/ChartTooltip";
import type { ChartDataPoint, TimeRange } from "@/lib/types";
import { formatCompactCurrency, formatPrice } from "@/lib/utils";

interface AssetPriceChartProps {
  data?: ChartDataPoint[];
  symbol: string;
  range: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  className?: string;
}

/** Price history chart for a single market instrument. */
export function AssetPriceChart({
  data,
  symbol,
  range,
  onRangeChange,
  isLoading = false,
  error = null,
  onRetry,
  className,
}: AssetPriceChartProps) {
  const reduce = useReducedMotion() ?? false;
  const rawId = useId();
  const gradientId = `asset-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <ChartWrapper
      title={`${symbol}/USD`}
      subtitle={`Simulated price action · ${range} range · USD`}
      icon={CandlestickChart}
      className={className}
      headerAction={<DateRangeSelector value={range} onChange={onRangeChange} />}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      isEmpty={!data || data.length === 0}
      emptyTitle={`No price history for ${symbol}`}
      emptyDescription="This market has not printed any simulated trades in the selected range."
    >
      <div className="h-[300px] w-full min-w-0 sm:h-[336px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.38} />
                <stop offset="70%" stopColor="hsl(var(--chart-1))" stopOpacity={0.07} />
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
              minTickGap={44}
              tickMargin={10}
              interval="preserveStartEnd"
              tick={{ fontSize: 10 }}
            />
            <YAxis
              orientation="right"
              tickLine={false}
              axisLine={false}
              width={72}
              tickCount={6}
              domain={["auto", "auto"]}
              tickFormatter={(value) =>
                Number(value) >= 1000 ? formatCompactCurrency(Number(value)) : formatPrice(Number(value))
              }
              tick={{ fontSize: 10 }}
            />
            <Tooltip
              cursor={{ stroke: "hsl(var(--primary))", strokeOpacity: 0.4, strokeDasharray: "3 4" }}
              content={<ValueTooltip labelPrefix={`${symbol} · `} />}
              wrapperStyle={{ outline: "none", zIndex: 20 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              name={`${symbol} price`}
              stroke="hsl(var(--chart-1))"
              strokeWidth={2.4}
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
