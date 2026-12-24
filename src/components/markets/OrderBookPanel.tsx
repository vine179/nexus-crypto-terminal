"use client";

import { BarChart3 } from "lucide-react";
import type { AssetDetail, OrderBookLevel } from "@/lib/types";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionHeading } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelSkeleton } from "@/components/ui/Skeletons";
import { Pill } from "@/components/ui/StatusBadge";
import { cn, formatPrice, formatTokenAmount } from "@/lib/utils";

function BookRow({
  level,
  side,
  price,
}: {
  level: OrderBookLevel;
  side: "ask" | "bid";
  price?: number;
}) {
  const fill = side === "ask" ? "bg-danger/10" : "bg-success/10";
  const text = side === "ask" ? "text-danger" : "text-success";
  return (
    <div className="relative grid grid-cols-3 gap-2 overflow-hidden rounded-md px-2 py-1 font-mono text-[11px] leading-5">
      <span
        className={cn("absolute inset-y-0 right-0 rounded-sm", fill)}
        style={{ width: `${Math.max(4, Math.min(100, level.depth))}%` }}
        aria-hidden="true"
      />
      <span className={cn("tabular relative z-10 font-medium", text)}>{formatPrice(level.price)}</span>
      <span className="tabular relative z-10 text-right text-muted-foreground">
        {formatTokenAmount(level.amount)}
      </span>
      <span className="tabular relative z-10 text-right text-muted-foreground">
        {formatTokenAmount(level.total)}
      </span>
      {price ? (
        <span className="sr-only">
          {side === "ask" ? "Ask" : "Bid"} at {formatPrice(level.price)}
        </span>
      ) : null}
    </div>
  );
}

interface OrderBookPanelProps {
  orderBook?: AssetDetail["orderBook"];
  price?: number;
  isLoading?: boolean;
  className?: string;
}

/** Depth ladder with asks above the spread and bids below. Used on asset detail and trade pages. */
export function OrderBookPanel({ orderBook, price, isLoading = false, className }: OrderBookPanelProps) {
  const asks = orderBook?.asks ?? [];
  const bids = orderBook?.bids ?? [];
  const bestAsk = asks[asks.length - 1]?.price;
  const bestBid = bids[0]?.price;
  const spread = bestAsk && bestBid ? Math.max(0, bestAsk - bestBid) : 0;
  const spreadPct = price && spread ? (spread / price) * 100 : 0;

  return (
    <GlassPanel hover className={cn("flex h-full min-w-0 flex-col p-4 sm:p-5", className)}>
      <SectionHeading
        icon={BarChart3}
        eyebrow="Market depth"
        title="Order book"
        subtitle="Aggregated bids and asks · simulated"
        action={<Pill tone="primary">0.01% tick</Pill>}
      />
      <div className="mt-4 flex-1 border-t border-border/45 pt-3">
        {isLoading ? (
          <PanelSkeleton lines={9} />
        ) : !orderBook || asks.length === 0 || bids.length === 0 ? (
          <EmptyState
            compact
            icon={BarChart3}
            title="No order book depth"
            description="Bids and asks will appear when market makers quote this instrument."
          />
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 px-2 pb-2 font-mono text-[9px] uppercase tracking-wider text-muted-foreground/75">
              <span>Price</span>
              <span className="text-right">Amount</span>
              <span className="text-right">Total</span>
            </div>

            <div className="space-y-0.5" aria-label="Ask orders">
              {[...asks].reverse().map((level, index) => (
                <BookRow key={`ask-${index}`} level={level} side="ask" price={price} />
              ))}
            </div>

            <div className="my-2 flex items-center justify-between gap-2 rounded-xl border border-border/60 bg-foreground/[0.035] px-2.5 py-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                Spread
              </span>
              <span className="tabular font-mono text-[11px] font-semibold text-foreground">
                {formatPrice(spread)} · {spreadPct.toFixed(2)}%
              </span>
            </div>

            <div className="space-y-0.5" aria-label="Bid orders">
              {bids.map((level, index) => (
                <BookRow key={`bid-${index}`} level={level} side="bid" price={price} />
              ))}
            </div>
          </>
        )}
      </div>
    </GlassPanel>
  );
}
