"use client";

import {
  Activity,
  ChartLine,
  Layers,
  Minus,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { Metric, Tone } from "@/lib/types";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { TiltCard } from "@/components/ui/TiltCard";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { Sparkline } from "@/components/ui/Sparkline";
import { Reveal } from "@/components/ui/Reveal";
import { KpiRowSkeleton } from "@/components/ui/Skeletons";
import { cn, formatPercent } from "@/lib/utils";

const METRIC_ICONS: Record<Metric["icon"], LucideIcon> = {
  wallet: Wallet,
  chart: ChartLine,
  layers: Layers,
  target: Target,
  pulse: Activity,
};

const TONE_META: Record<Tone, { icon: string; spark: string; aura: string }> = {
  primary: { icon: "border-primary/30 bg-primary/12 text-primary", spark: "hsl(var(--primary))", aura: "bg-primary/20" },
  secondary: { icon: "border-secondary/30 bg-secondary/12 text-secondary", spark: "hsl(var(--secondary))", aura: "bg-secondary/20" },
  success: { icon: "border-success/30 bg-success/12 text-success", spark: "hsl(var(--success))", aura: "bg-success/20" },
  warning: { icon: "border-warning/30 bg-warning/12 text-warning", spark: "hsl(var(--warning))", aura: "bg-warning/20" },
  danger: { icon: "border-danger/30 bg-danger/12 text-danger", spark: "hsl(var(--danger))", aura: "bg-danger/20" },
  info: { icon: "border-info/30 bg-info/12 text-info", spark: "hsl(var(--info))", aura: "bg-info/20" },
  neutral: { icon: "border-border bg-foreground/5 text-muted-foreground", spark: "hsl(var(--muted-foreground))", aura: "bg-foreground/10" },
};

function digitsFor(metric: Metric) {
  if (metric.format === "percent") return 1;
  if (metric.format === "number") return Number.isInteger(metric.value) ? 0 : 2;
  return 2;
}

function changeLabelFor(metric: Metric) {
  if (metric.id === "metric-positions") {
    return `${metric.change >= 0 ? "+" : ""}${metric.change}`;
  }
  if (metric.id === "mkt-fear") {
    return `${metric.change >= 0 ? "+" : ""}${metric.change} pts`;
  }
  return formatPercent(metric.change, 2);
}

export function KPICard({ metric, index = 0 }: { metric: Metric; index?: number }) {
  const Icon = METRIC_ICONS[metric.icon] ?? Activity;
  const tone = TONE_META[metric.tone] ?? TONE_META.primary;
  const positive = metric.change > 0;
  const negative = metric.change < 0;
  const ChangeIcon = positive ? TrendingUp : negative ? TrendingDown : Minus;

  return (
    <Reveal delay={index * 0.06} y={18} className="h-full min-w-0">
      <TiltCard className="h-full" innerClassName="h-full rounded-3xl" maxTilt={4.5}>
        <GlassPanel
          corners
          hover
          className="flex h-full flex-col overflow-hidden rounded-3xl p-4 sm:p-5"
        >
          <span
            className={cn(
              "pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full opacity-70 blur-3xl",
              tone.aura,
            )}
            aria-hidden="true"
          />

          <div className="relative flex items-start justify-between gap-3">
            <p className="max-w-[78%] text-[11px] font-medium uppercase leading-4 tracking-[0.14em] text-muted-foreground">
              {metric.label}
            </p>
            <span
              className={cn(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
                tone.icon,
              )}
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" />
            </span>
          </div>

          <div className="relative mt-4 min-w-0">
            <AnimatedNumber
              value={metric.value}
              format={metric.format}
              digits={digitsFor(metric)}
              className="block truncate text-[1.7rem] font-bold leading-none tracking-tight text-foreground sm:text-[2rem] xl:text-[1.62rem] 2xl:text-[2rem]"
            />
          </div>

          <div className="relative mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1">
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold",
                positive
                  ? "border-success/25 bg-success/10 text-success"
                  : negative
                    ? "border-danger/25 bg-danger/10 text-danger"
                    : "border-border bg-foreground/5 text-muted-foreground",
              )}
            >
              <ChangeIcon className="h-3 w-3" aria-hidden="true" />
              {changeLabelFor(metric)}
            </span>
            <span className="text-[11px] text-muted-foreground">{metric.changeLabel}</span>
          </div>

          <div className="relative mt-4 flex flex-1 items-end justify-between gap-3 border-t border-border/45 pt-3">
            <p className="min-w-0 flex-1 text-[11px] leading-[1.5] text-muted-foreground">{metric.hint}</p>
            <div className="h-10 w-[72px] shrink-0 xl:w-[84px] 2xl:w-[96px]">
              <Sparkline
                data={metric.sparkline}
                color={tone.spark}
                width={96}
                height={40}
                className="h-10"
                ariaLabel={`${metric.label}: ${metric.hint}`}
              />
            </div>
          </div>
        </GlassPanel>
      </TiltCard>
    </Reveal>
  );
}

interface KPICardRowProps {
  metrics?: Metric[];
  isLoading?: boolean;
  className?: string;
}

export function KPICardRow({ metrics, isLoading = false, className }: KPICardRowProps) {
  if (isLoading) return <KpiRowSkeleton />;
  if (!metrics || metrics.length === 0) return null;
  return (
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {metrics.map((metric, index) => (
        <KPICard key={metric.id} metric={metric} index={index} />
      ))}
    </div>
  );
}
