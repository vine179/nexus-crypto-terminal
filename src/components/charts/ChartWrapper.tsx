"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { AlertTriangle, ChartNoAxesCombined, RefreshCw } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionHeading } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { ChartSkeleton } from "@/components/ui/Skeletons";
import { cn } from "@/lib/utils";

interface ChartWrapperProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  icon?: LucideIcon;
  headerAction?: ReactNode;
  isLoading?: boolean;
  error?: string | Error | null;
  isEmpty?: boolean;
  onRetry?: () => void;
  emptyIcon?: LucideIcon;
  emptyTitle?: string;
  emptyDescription?: string;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  footer?: ReactNode;
}

/** Shared chart frame with explicit loading, empty and error states. */
export function ChartWrapper({
  title,
  subtitle,
  eyebrow,
  icon,
  headerAction,
  isLoading = false,
  error = null,
  isEmpty = false,
  onRetry,
  emptyIcon = ChartNoAxesCombined,
  emptyTitle = "No data to chart yet",
  emptyDescription = "Data will appear here as soon as the feed reports activity.",
  children,
  className,
  bodyClassName,
  footer,
}: ChartWrapperProps) {
  const errorMessage =
    error instanceof Error ? error.message : typeof error === "string" ? error : error ? "The data feed did not respond." : "";

  return (
    <GlassPanel hover className={cn("flex h-full min-w-0 flex-col p-4 sm:p-5", className)}>
      <SectionHeading title={title} subtitle={subtitle} eyebrow={eyebrow} icon={icon} action={headerAction} />
      <div className={cn("mt-4 min-w-0 flex-1", bodyClassName)}>
        {isLoading ? (
          <ChartSkeleton className="h-[280px]" />
        ) : error ? (
          <EmptyState
            compact
            icon={AlertTriangle}
            title="Chart failed to load"
            description={errorMessage || "Check your connection and try again."}
            action={
              onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              ) : null
            }
          />
        ) : isEmpty ? (
          <EmptyState compact icon={emptyIcon} title={emptyTitle} description={emptyDescription} />
        ) : (
          children
        )}
      </div>
      {footer && !isLoading && !error && !isEmpty ? <div className="mt-4">{footer}</div> : null}
    </GlassPanel>
  );
}
