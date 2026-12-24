"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PortfolioChart } from "@/components/charts/PortfolioChart";
import { VolumeBarChart } from "@/components/charts/VolumeBarChart";
import { AllocationDonut } from "@/components/charts/AllocationDonut";
import { Reveal } from "@/components/ui/Reveal";
import { fetchOverview, fetchPortfolioSeries } from "@/lib/api/dashboard";
import { TOTAL_PORTFOLIO_VALUE } from "@/lib/mock-data";
import type { TimeRange } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Three-chart row: portfolio curve, sector flows and allocation donut. */
export function ChartsSection({ className }: { className?: string }) {
  const [range, setRange] = useState<TimeRange>("30D");

  const overviewQuery = useQuery({
    queryKey: ["overview"],
    queryFn: fetchOverview,
    staleTime: 30_000,
  });

  const seriesQuery = useQuery({
    queryKey: ["portfolio-series", range],
    queryFn: () => fetchPortfolioSeries(range),
    staleTime: 60_000,
  });

  const overviewError = overviewQuery.error instanceof Error ? overviewQuery.error : null;
  const seriesError = seriesQuery.error instanceof Error ? seriesQuery.error : null;

  return (
    <section
      aria-label="Portfolio and market charts"
      className={cn("grid min-w-0 gap-4 lg:grid-cols-2 2xl:grid-cols-12", className)}
    >
      <Reveal delay={0.04} y={20} className="min-w-0 lg:col-span-2 2xl:col-span-6">
        <PortfolioChart
          data={seriesQuery.data}
          range={range}
          onRangeChange={setRange}
          isLoading={seriesQuery.isLoading}
          error={seriesError}
          onRetry={() => void seriesQuery.refetch()}
        />
      </Reveal>

      <Reveal delay={0.1} y={20} className="min-w-0 lg:col-span-1 2xl:col-span-3">
        <VolumeBarChart
          data={overviewQuery.data?.sectorFlow}
          isLoading={overviewQuery.isLoading}
          error={overviewError}
          onRetry={() => void overviewQuery.refetch()}
        />
      </Reveal>

      <Reveal delay={0.16} y={20} className="min-w-0 lg:col-span-1 2xl:col-span-3">
        <AllocationDonut
          data={overviewQuery.data?.allocation}
          total={TOTAL_PORTFOLIO_VALUE}
          isLoading={overviewQuery.isLoading}
          error={overviewError}
          onRetry={() => void overviewQuery.refetch()}
        />
      </Reveal>
    </section>
  );
}
