"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu } from "lucide-react";
import { GlobalSearch } from "@/components/layout/GlobalSearch";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { UserDropdown } from "@/components/layout/UserDropdown";
import { useUI } from "@/components/providers";
import { ALL_NAV_ITEMS, isNavItemActive } from "@/lib/navigation";
import { cn } from "@/lib/utils";

interface Crumb {
  label: string;
  href: string | null;
}

function getBreadcrumbs(pathname: string): Crumb[] {
  const active = ALL_NAV_ITEMS.filter((item) => isNavItemActive(pathname, item.href)).sort(
    (a, b) => b.href.length - a.href.length,
  )[0];
  if (!active) {
    return [
      { label: "Overview", href: "/dashboard" },
      { label: "Not found", href: null },
    ];
  }
  const crumbs: Crumb[] = [{ label: active.label, href: active.href }];
  if (active.href !== "/dashboard") {
    const parts = pathname.slice(active.href.length).split("/").filter(Boolean);
    parts.forEach((part) => {
      crumbs.push({
        label: decodeURIComponent(part).replace(/-/g, "+").toUpperCase(),
        href: null,
      });
    });
  }
  return crumbs;
}

export function TopBar() {
  const pathname = usePathname();
  const { setNavOpen } = useUI();
  const crumbs = getBreadcrumbs(pathname);

  return (
    <header className="sticky top-0 z-50 flex h-[68px] items-center gap-2 border-b border-border/55 bg-background/75 px-4 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/45 sm:gap-3 sm:px-6 xl:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          aria-label="Open navigation menu"
          className="-ml-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 md:hidden"
        >
          <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>

        <span className="hidden font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/65 lg:block">
          Terminal
        </span>
        <span className="hidden h-4 w-px bg-border/70 lg:block" aria-hidden="true" />

        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex min-w-0 items-center gap-1.5 text-sm">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;
              return (
                <li
                  key={`${crumb.label}-${index}`}
                  className={cn("min-w-0 items-center gap-1.5", last ? "flex" : "hidden md:flex")}
                >
                  {index > 0 ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/45" aria-hidden="true" />
                  ) : null}
                  {crumb.href && !last ? (
                    <Link
                      href={crumb.href}
                      className="link-underline truncate font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      aria-current={last ? "page" : undefined}
                      className={cn(
                        "truncate font-semibold tracking-tight",
                        last ? "text-foreground" : "text-muted-foreground",
                        last && index > 0 && "font-mono text-xs tracking-[0.12em] text-primary",
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
        <div
          className="mr-1 hidden items-center gap-2 rounded-full border border-success/25 bg-success/[0.08] px-2.5 py-1 lg:flex"
          title="This demo uses a simulated market feed."
        >
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          <span className="font-mono text-[10px] font-medium uppercase tracking-wider text-success">
            Demo feed
          </span>
          <span className="font-mono text-[10px] text-muted-foreground">12ms</span>
        </div>
        <GlobalSearch />
        <NotificationBell />
        <ThemeToggle />
        <span className="mx-0.5 hidden h-6 w-px bg-border/70 sm:block" aria-hidden="true" />
        <UserDropdown />
      </div>
    </header>
  );
}
