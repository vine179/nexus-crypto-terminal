"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("NEXUS route error:", error);
  }, [error]);

  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
      <GlassPanel corners className="w-full max-w-xl overflow-hidden p-6 text-center sm:p-8">
        <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-danger/30 bg-danger/10 text-danger">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="hud-label text-danger">System interruption</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          This view hit an unexpected fault.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          The terminal shell is still online. Retry this view, or return to the overview to continue
          monitoring your portfolio.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_0_28px_-8px_hsl(var(--primary))] transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry view
          </button>
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-foreground/5 px-4 text-sm font-medium text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to overview
          </Link>
        </div>
      </GlassPanel>
    </div>
  );
}
