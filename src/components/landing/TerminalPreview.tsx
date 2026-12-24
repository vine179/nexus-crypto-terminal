"use client";

import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  TrendingUp,
  Zap,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Pill } from "@/components/ui/StatusBadge";
import { Sparkline } from "@/components/ui/Sparkline";
import { TiltCard } from "@/components/ui/TiltCard";
import { cn } from "@/lib/utils";

const EQUITY_SERIES = [
  36, 38, 37, 41, 40, 44, 43, 46, 49, 47, 52, 50, 55, 54, 58, 61, 59, 63, 66, 64, 69, 72, 70, 75,
  74, 79, 83, 82, 88, 91,
];

const HOLDINGS = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    color: "#F7931A",
    price: "$94,218.42",
    change: "+2.84%",
    up: true,
    trend: [41, 43, 42, 46, 45, 49, 48, 52, 55, 54, 58, 60],
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    color: "#627EEA",
    price: "$3,412.18",
    change: "-0.62%",
    up: false,
    trend: [58, 57, 59, 56, 54, 55, 52, 53, 50, 51, 49, 48],
  },
  {
    symbol: "SOL",
    name: "Solana",
    color: "#9945FF",
    price: "$188.34",
    change: "+4.91%",
    up: true,
    trend: [30, 34, 33, 38, 41, 39, 45, 48, 52, 56, 61, 66],
  },
];

const ALLOCATION = [
  { label: "BTC", pct: 42.0, bar: "bg-chart-1" },
  { label: "ETH", pct: 23.5, bar: "bg-chart-2" },
  { label: "SOL", pct: 11.8, bar: "bg-chart-3" },
  { label: "Cash", pct: 3.4, bar: "bg-muted-foreground" },
  { label: "Other", pct: 19.3, bar: "bg-chart-4" },
];

const QUICK_STATS = [
  { label: "24h P&L", value: "+$6,200.18", tone: "text-success" },
  { label: "Win rate", value: "68.4%", tone: "text-foreground" },
  { label: "Sharpe", value: "2.41", tone: "text-primary" },
];

/**
 * Hero visual: a tilted, live-feeling glass terminal mockup with floating
 * fill and signal notices. All figures are simulated demo values.
 */
export function TerminalPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[620px]">
      {/* Ambient glow and orbit rings */}
      <div className="pointer-events-none absolute -inset-10" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/[0.16] blur-[100px]" />
        <div className="absolute right-0 top-8 h-52 w-52 rounded-full bg-secondary/[0.14] blur-[80px]" />
        <div className="landing-orbit -inset-4 animate-spin-slow" />
        <div className="landing-orbit -inset-12 [animation:spin-slow_42s_linear_infinite_reverse]" />
        <div className="landing-orbit -inset-24 hidden opacity-50 sm:block" />
      </div>

      <TiltCard maxTilt={5} className="relative z-10" innerClassName="rounded-[28px]">
        <GlassPanel
          corners
          className="scan-overlay relative overflow-hidden rounded-[28px] p-3 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)] sm:p-4"
        >
          {/* Window chrome */}
          <div className="relative flex items-center justify-between gap-2 px-1.5 pb-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex shrink-0 gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
              </span>
              <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground/80">
                NEXUS Terminal
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-success/25 bg-success/10 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-wider text-success">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" aria-hidden="true" />
              Demo live
            </span>
          </div>

          <div className="relative rounded-2xl border border-border/55 bg-background/40 p-3.5 sm:p-4">
            {/* Portfolio value */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="hud-label !text-[9px]">Total portfolio value</p>
                <AnimatedNumber
                  value={284912.64}
                  format="currency"
                  digits={2}
                  className="mt-1.5 block text-2xl font-bold leading-none tracking-tight text-foreground sm:text-[2rem]"
                />
              </div>
              <div className="flex flex-col items-start gap-1 sm:items-end">
                <Pill tone="success">
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  +2.22% today
                </Pill>
                <span className="text-[10px] text-muted-foreground">Simulated · demo funds</span>
              </div>
            </div>

            {/* Equity curve */}
            <div className="relative mt-4 overflow-hidden rounded-2xl border border-border/50 bg-background/30 p-3">
              <div className="landing-dot-grid absolute inset-0 opacity-40" aria-hidden="true" />
              <div className="relative flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground sm:text-[10px]">
                  <Activity className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  30-day equity curve
                </div>
                <span className="rounded-full border border-border/60 bg-foreground/[0.04] px-2 py-0.5 font-mono text-[9px] text-muted-foreground">
                  USD · <span className="text-success">+34.8% YTD</span>
                </span>
              </div>
              <div className="relative mt-2 h-24 sm:h-28">
                <Sparkline
                  data={EQUITY_SERIES}
                  color="hsl(var(--chart-1))"
                  width={520}
                  height={150}
                  strokeWidth={2.4}
                  className="h-24 sm:h-28"
                  ariaLabel="Simulated 30-day portfolio equity curve trending upward"
                />
              </div>
            </div>

            {/* Quick stats */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {QUICK_STATS.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-border/50 bg-background/30 px-2.5 py-2"
                >
                  <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground sm:text-[9px]">
                    {stat.label}
                  </p>
                  <p
                    className={cn(
                      "tabular mt-1 truncate font-mono text-[11px] font-semibold sm:text-xs",
                      stat.tone,
                    )}
                  >
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Holdings + allocation */}
            <div className="mt-3 grid gap-2 sm:grid-cols-[1.15fr_0.85fr]">
              <div className="rounded-xl border border-border/50 bg-background/30 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="hud-label !text-[9px]">Top holdings</p>
                  <span className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground/70">
                    Simulated
                  </span>
                </div>
                <ul className="mt-2 space-y-2">
                  {HOLDINGS.map((asset) => (
                    <li key={asset.symbol} className="flex items-center gap-2">
                      <CoinIcon symbol={asset.symbol} color={asset.color} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[11px] font-semibold tracking-wide text-foreground">
                          {asset.symbol}
                        </p>
                        <p className="truncate text-[9px] text-muted-foreground">{asset.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="tabular font-mono text-[10px] text-foreground">{asset.price}</p>
                        <p
                          className={cn(
                            "tabular font-mono text-[9px] font-semibold",
                            asset.up ? "text-success" : "text-danger",
                          )}
                        >
                          {asset.change}
                        </p>
                      </div>
                      <div className="hidden h-6 w-12 shrink-0 sm:block">
                        <Sparkline
                          data={asset.trend}
                          color={asset.up ? "hsl(var(--success))" : "hsl(var(--danger))"}
                          width={52}
                          height={24}
                          strokeWidth={1.5}
                          className="h-6"
                          ariaLabel={`${asset.name} simulated 7-day trend`}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-border/50 bg-background/30 p-3">
                <div>
                  <p className="hud-label !text-[9px]">Allocation map</p>
                  <div
                    className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-foreground/[0.06]"
                    aria-hidden="true"
                  >
                    {ALLOCATION.map((slice) => (
                      <span
                        key={slice.label}
                        className={slice.bar}
                        style={{ width: `${slice.pct}%` }}
                      />
                    ))}
                  </div>
                  <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px]">
                    {ALLOCATION.map((slice) => (
                      <li key={slice.label} className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <span
                            className={cn("h-1.5 w-1.5 shrink-0 rounded-full", slice.bar)}
                            aria-hidden="true"
                          />
                          {slice.label}
                        </span>
                        <span className="tabular font-mono text-muted-foreground/90">
                          {slice.pct.toFixed(1)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-3 flex items-center gap-1.5 border-t border-border/40 pt-2.5 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
                  Feed latency 12 ms
                </div>
              </div>
            </div>
          </div>
        </GlassPanel>

        {/* Floating fill notice */}
        <div className="absolute -top-5 left-1/2 z-20 hidden -translate-x-1/2 sm:block">
          <div className="glass-raised animate-float flex items-center gap-2 rounded-2xl border-success/25 px-3 py-2.5 shadow-xl">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-success/30 bg-success/10 text-success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[11px] font-semibold text-foreground">Paper order filled</p>
              <p className="font-mono text-[10px] text-muted-foreground">
                +0.42 BTC · $94,182.40
              </p>
            </div>
          </div>
        </div>

        {/* Floating signal notice */}
        <div className="glass-raised animate-float absolute -bottom-5 left-2 z-20 hidden items-center gap-2 rounded-2xl border-primary/25 px-3 py-2.5 shadow-xl [animation-delay:-2.5s] sm:flex sm:left-4 lg:-left-5 xl:-left-8">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-foreground">SOL momentum building</p>
            <p className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
              <TrendingUp className="h-3 w-3 text-success" aria-hidden="true" />
              Signal · 24h +4.91%
            </p>
          </div>
        </div>
      </TiltCard>
    </div>
  );
}
