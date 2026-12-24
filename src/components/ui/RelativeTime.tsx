"use client";

import { useEffect, useState } from "react";
import { cn, formatFullDate, formatRelativeTime } from "@/lib/utils";

interface RelativeTimeProps {
  timestamp: number;
  className?: string;
  /** Set false inside dense layouts where a tooltip would be clipped. */
  tooltip?: boolean;
}

/** Relative timestamp ("4m ago") with full local date/time in a hover/focus tooltip. */
export function RelativeTime({ timestamp, className, tooltip = true }: RelativeTimeProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 20_000);
    return () => window.clearInterval(timer);
  }, [timestamp]);

  const relative = formatRelativeTime(timestamp, now);
  const full = formatFullDate(timestamp);

  if (!tooltip) {
    return (
      <time
        dateTime={new Date(timestamp).toISOString()}
        className={cn("tabular whitespace-nowrap", className)}
        suppressHydrationWarning
      >
        {relative}
      </time>
    );
  }

  return (
    <span className="group/rel relative inline-flex">
      <time
        dateTime={new Date(timestamp).toISOString()}
        className={cn(
          "tabular cursor-help whitespace-nowrap rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
          className,
        )}
        tabIndex={0}
        aria-label={`${relative}. ${full}`}
        suppressHydrationWarning
      >
        {relative}
      </time>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-border/80 bg-background/95 px-2.5 py-1.5 font-mono text-[10px] font-medium text-foreground opacity-0 shadow-xl backdrop-blur-xl transition-all duration-150 group-hover/rel:translate-y-0 group-hover/rel:opacity-100 group-focus-within/rel:translate-y-0 group-focus-within/rel:opacity-100"
      >
        {full}
      </span>
    </span>
  );
}
