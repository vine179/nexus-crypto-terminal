"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface SparklineProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  strokeWidth?: number;
  fill?: boolean;
  className?: string;
  ariaLabel?: string;
}

/** Lightweight SVG sparkline with a soft area fill and an end-point marker. */
export function Sparkline({
  data,
  color = "hsl(var(--primary))",
  width = 120,
  height = 40,
  strokeWidth = 1.8,
  fill = true,
  className,
  ariaLabel,
}: SparklineProps) {
  const rawId = useId();
  const gradientId = `spark-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const padX = 3;
  const padY = strokeWidth + 2;
  const clean = data.filter((value) => Number.isFinite(value));
  if (clean.length === 0) {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={cn("h-10 w-full", className)}
        preserveAspectRatio="none"
        role="img"
        aria-label={ariaLabel ?? "No trend data"}
      >
        <line
          x1={padX}
          x2={width - padX}
          y1={height / 2}
          y2={height / 2}
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeDasharray="3 4"
          className="text-muted-foreground"
        />
      </svg>
    );
  }

  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const spread = max - min || 1;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const points = clean.map((value, index) => {
    const x = padX + (clean.length === 1 ? innerW / 2 : (index / (clean.length - 1)) * innerW);
    const y = padY + innerH - ((value - min) / spread) * innerH;
    return [x, y] as const;
  });
  const line = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const first = points[0];
  const last = points[points.length - 1];
  const area = `${line} L${last[0].toFixed(2)},${height} L${first[0].toFixed(2)},${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("h-10 w-full overflow-visible", className)}
      preserveAspectRatio="none"
      role="img"
      aria-label={ariaLabel ?? "Trend sparkline"}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.34" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill ? <path d={area} fill={`url(#${gradientId})`} /> : null}
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={last[0]} cy={last[1]} r={strokeWidth + 1} fill={color} />
      <circle cx={last[0]} cy={last[1]} r={strokeWidth + 4} fill={color} opacity="0.18" />
    </svg>
  );
}
