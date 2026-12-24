"use client";

import { formatCurrency, formatNumber } from "@/lib/utils";

export interface TooltipEntry {
  value?: number | string | Array<number | string>;
  dataKey?: string | number;
  color?: string;
  name?: string | number;
}

interface ValueTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<TooltipEntry>;
  label?: string | number;
  mode?: "currency" | "millions" | "percent";
  labelPrefix?: string;
}

/** Custom tooltip shared by the Recharts panels (styled for the glass theme). */
export function ValueTooltip({
  active,
  payload,
  label,
  mode = "currency",
  labelPrefix = "",
}: ValueTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const rows = payload.filter((entry) => typeof entry.value === "number");

  return (
    <div className="min-w-[170px] rounded-xl border border-border/80 bg-background/95 p-3 shadow-2xl backdrop-blur-xl">
      <p className="hud-label mb-2 !text-muted-foreground">
        {labelPrefix}
        {label}
      </p>
      <div className="space-y-1.5">
        {rows.map((entry) => {
          const value = Number(entry.value);
          return (
            <div key={`${entry.dataKey}`} className="flex items-center justify-between gap-5 text-xs">
              <span className="flex items-center gap-2 text-muted-foreground">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: entry.color ?? "hsl(var(--primary))" }}
                  aria-hidden="true"
                />
                {entry.name}
              </span>
              <span className="tabular font-mono font-semibold text-foreground">
                {mode === "percent"
                  ? `${value > 0 ? "+" : ""}${value.toFixed(2)}%`
                  : mode === "millions"
                    ? `$${formatNumber(value, 1)}M`
                    : formatCurrency(value, 2)}
              </span>
            </div>
          );
        })}
        {rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No values for this point.</p>
        ) : null}
      </div>
    </div>
  );
}

export function AllocationTooltip({
  active,
  payload,
  total,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: { name?: string; symbol?: string; value?: number; percentage?: number; color?: string } }>;
  total?: number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="min-w-[170px] rounded-xl border border-border/80 bg-background/95 p-3 shadow-2xl backdrop-blur-xl">
      <div className="flex items-center gap-2">
        <span
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: item.color ?? "hsl(var(--primary))" }}
          aria-hidden="true"
        />
        <p className="text-xs font-semibold text-foreground">{item.name}</p>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-4">
        <span className="tabular font-mono text-sm font-semibold text-foreground">
          {formatCurrency(Number(item.value ?? 0), 2)}
        </span>
        <span className="tabular font-mono text-[11px] text-primary">
          {Number(item.percentage ?? 0).toFixed(2)}%
        </span>
      </div>
      {total ? (
        <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          of {formatCurrency(total, 0)} total
        </p>
      ) : null}
    </div>
  );
}
