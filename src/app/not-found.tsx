import Link from "next/link";
import { ArrowLeft, Compass, SearchX } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { GlassPanel } from "@/components/ui/GlassPanel";

export default function NotFound() {
  return (
    <AppShell>
      <div className="flex min-h-[68vh] items-center justify-center py-6">
        <GlassPanel corners className="scan-overlay relative w-full max-w-2xl overflow-hidden p-6 text-center sm:p-10">
          <span
            className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-glow-sm">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="hud-label text-primary">Signal lost · Error 404</p>
            <h1 className="mt-2 font-display text-6xl font-black tracking-[0.12em] text-gradient sm:text-7xl">
              404
            </h1>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              This coordinate is outside the map.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              The route you requested does not exist in the terminal. Check the address, or jump back
              to a live view below.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_0_28px_-8px_hsl(var(--primary))] transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to overview
              </Link>
              <Link
                href="/markets"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border/80 bg-foreground/5 px-4 text-sm font-medium text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                Explore markets
              </Link>
            </div>
          </div>
        </GlassPanel>
      </div>
    </AppShell>
  );
}
