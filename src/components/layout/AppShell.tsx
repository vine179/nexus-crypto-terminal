"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { PageSkeleton } from "@/components/ui/Skeletons";
import { useUI } from "@/components/providers";

/**
 * Persistent application shell. The sidebar and top bar stay mounted while
 * only the page outlet inside <main> swaps on navigation.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { setNavOpen, toggleSidebar } = useUI();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setNavOpen(false);
  }, [pathname, setNavOpen]);

  // Wait for the shell to hydrate before mounting query-driven pages. This keeps
  // the server HTML and the first client render identical, so fast mock
  // responses cannot trigger a hydration mismatch mid-render.
  useEffect(() => {
    setHydrated(true);
  }, []);

  // "[" toggles the desktop sidebar unless the user is typing in a field.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "[" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (window.matchMedia("(max-width: 1279px)").matches) return;
      event.preventDefault();
      toggleSidebar();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSidebar]);

  return (
    <div className="relative z-10 flex min-h-screen w-full">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <ScrollProgress />
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main
          id="main-content"
          tabIndex={-1}
          className="relative min-w-0 flex-1 px-4 pb-28 pt-5 focus:outline-none sm:px-6 sm:pt-6 md:pb-10 xl:px-8 xl:pt-7"
        >
          <div className="mx-auto w-full max-w-[1560px]">{hydrated ? children : <PageSkeleton />}</div>
          <footer className="mx-auto mt-10 flex w-full max-w-[1560px] flex-col gap-1.5 border-t border-border/40 pt-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60 sm:flex-row sm:items-center sm:justify-between">
            <span>NEXUS Terminal · Demo environment</span>
            <span>Simulated market data · Not financial advice</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
