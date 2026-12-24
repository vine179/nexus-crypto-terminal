"use client";

import type { TimeRange } from "@/lib/types";
import { cn } from "@/lib/utils";

export const TIME_RANGES: TimeRange[] = ["24H", "7D", "30D", "90D", "1Y"];

interface DateRangeSelectorProps {
  value: TimeRange;
  onChange: (range: TimeRange) => void;
  className?: string;
}

export function DateRangeSelector({ value, onChange, className }: DateRangeSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Chart date range"
      className={cn("glass-inset inline-flex items-center gap-0.5 rounded-xl p-1", className)}
    >
      {TIME_RANGES.map((range) => {
        const active = value === range;
        return (
          <button
            key={range}
            type="button"
            onClick={() => onChange(range)}
            aria-pressed={active}
            className={cn(
              "h-11 min-w-11 rounded-lg px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-8 sm:min-w-[38px] sm:px-2",
              active
                ? "bg-primary/15 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.35)]"
                : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
            )}
          >
            {range}
          </button>
        );
      })}
    </div>
  );
}
