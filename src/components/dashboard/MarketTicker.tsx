"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { getBaseAssets } from "@/lib/mock-data";
import { cn, formatPercent, formatPrice, trendTextClass } from "@/lib/utils";

/** Auto-scrolling market tape. Duplicated content makes the marquee loop seamlessly. */
export function MarketTicker() {
  const assets = useMemo(() => getBaseAssets(), []);

  return (
    <section
      aria-label="Market tape: live prices for major crypto assets"
      className="glass-subtle relative flex min-w-0 items-center overflow-hidden rounded-2xl"
    >
      <div className="relative z-10 flex h-11 shrink-0 items-center gap-2 border-r border-border/50 bg-background/50 px-3 sm:px-4">
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
        </span>
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-success">
          Tape
        </span>
      </div>

      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background/65 to-transparent"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-background/65 to-transparent"
          aria-hidden="true"
        />
        <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1 ? "true" : undefined}>
              {assets.map((asset) => {
                const positive = asset.change24h >= 0;
                return (
                  <Link
                    key={`${copy}-${asset.symbol}`}
                    href={`/markets/${asset.symbol}`}
                    tabIndex={copy === 1 ? -1 : undefined}
                    className="group mx-4 inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    <CoinIcon symbol={asset.symbol} color={asset.color} size="xs" className="h-6 w-6 text-[9px]" />
                    <span className="font-mono font-semibold tracking-wide text-foreground group-hover:text-primary">
                      {asset.symbol}
                    </span>
                    <span className="tabular font-mono text-[11px] text-muted-foreground">
                      {formatPrice(asset.price)}
                    </span>
                    <span
                      className={cn(
                        "tabular inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold",
                        trendTextClass(asset.change24h),
                      )}
                    >
                      {positive ? (
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                      )}
                      {formatPercent(asset.change24h)}
                    </span>
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
