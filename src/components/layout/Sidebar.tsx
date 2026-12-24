"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { ALL_NAV_ITEMS, NAV_GROUPS, isNavItemActive } from "@/lib/navigation";
import { CURRENT_USER } from "@/lib/mock-data";
import { useUI } from "@/components/providers";
import { useIsMobile, useIsTablet } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/45 bg-primary/10 text-primary shadow-glow-sm",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 19V5l14 14V5" />
      </svg>
      <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-secondary shadow-[0_0_9px_hsl(var(--secondary))]" />
      <span className="absolute inset-0 rounded-xl bg-primary/20 blur-md" aria-hidden="true" />
    </span>
  );
}

function SidebarContent({
  collapsed,
  overlay = false,
  onToggle,
  onNavigate,
}: {
  collapsed: boolean;
  overlay?: boolean;
  onToggle: () => void;
  onNavigate: () => void;
}) {
  const pathname = usePathname();
  const { unreadCount, toast } = useUI();
  const navRef = useRef<HTMLElement>(null);

  const handleNavKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const links = Array.from(
      navRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-nav-item]") ?? [],
    );
    if (links.length === 0) return;
    const activeIndex = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (event.key === "Home") {
      event.preventDefault();
      links[0].focus();
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      links[links.length - 1].focus();
      return;
    }
    event.preventDefault();
    const delta = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = activeIndex === -1 ? 0 : (activeIndex + delta + links.length) % links.length;
    links[nextIndex].focus();
  };

  const handleSignOut = () => {
    onNavigate();
    toast({
      title: "Demo session only",
      description: "Sign-out is disabled in this demo. No account data was changed.",
      variant: "info",
    });
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {/* Brand + collapse control */}
      <div
        className={cn(
          "flex h-[68px] shrink-0 items-center border-b border-border/50 px-3",
          collapsed ? "justify-center" : "justify-between gap-2",
        )}
      >
        <Link
          href="/dashboard"
          onClick={onNavigate}
          aria-label="NEXUS home"
          className="group flex min-w-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <LogoMark />
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block font-display text-[13px] font-bold leading-none tracking-[0.26em] text-foreground">
                NEXUS
              </span>
              <span className="mt-1.5 block font-mono text-[8.5px] uppercase leading-none tracking-[0.22em] text-primary/85">
                Crypto terminal
              </span>
            </span>
          ) : null}
        </Link>
        {overlay ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Close navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-foreground/5 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : !collapsed ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            title="Collapse sidebar ( [ )"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-transparent text-muted-foreground transition-colors hover:border-border/70 hover:bg-foreground/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {collapsed ? (
        <div className="flex shrink-0 justify-center px-3 pt-3">
          <button
            type="button"
            onClick={onToggle}
            aria-label="Expand sidebar"
            title={overlay ? "Expand navigation" : "Expand sidebar ( [ )"}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/60 bg-foreground/[0.035] text-muted-foreground transition-all hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {/* Navigation */}
      <nav
        ref={navRef}
        aria-label="Primary navigation"
        onKeyDown={handleNavKeyDown}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-3"
      >
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className={cn(groupIndex > 0 && "mt-4 border-t border-border/45 pt-4")}>
            {collapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-border/70" aria-hidden="true" />
            ) : (
              <p className="hud-label mb-2 px-3">{group.label}</p>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const active = isNavItemActive(pathname, item.href);
                const badge = item.badgeKey === "activity" ? unreadCount : 0;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      data-nav-item
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                        collapsed && "justify-center px-0",
                        active
                          ? "bg-gradient-to-r from-primary/16 via-primary/8 to-transparent text-foreground"
                          : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
                      )}
                    >
                      {active ? (
                        <span
                          className="absolute left-0 top-2 h-7 w-[3px] rounded-full bg-primary shadow-[0_0_12px_hsl(var(--primary))]"
                          aria-hidden="true"
                        />
                      ) : null}
                      <item.icon
                        className={cn(
                          "h-[18px] w-[18px] shrink-0 transition-colors",
                          active
                            ? "text-primary drop-shadow-[0_0_6px_hsl(var(--primary)/0.55)]"
                            : "text-muted-foreground/85 group-hover:text-foreground",
                        )}
                        aria-hidden="true"
                      />
                      {!collapsed ? (
                        <>
                          <span className="min-w-0 flex-1 truncate">{item.label}</span>
                          {badge > 0 ? (
                            <span
                              className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-secondary/40 bg-secondary/15 px-1.5 font-mono text-[10px] font-semibold text-secondary"
                              aria-label={`${badge} unread events`}
                            >
                              {badge}
                            </span>
                          ) : null}
                        </>
                      ) : badge > 0 ? (
                        <span
                          className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-secondary shadow-[0_0_8px_hsl(var(--secondary))]"
                          aria-hidden="true"
                        />
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Operator profile */}
      <div className="shrink-0 border-t border-border/50 p-3">
        <div
          className={cn(
            "flex items-center gap-2 rounded-2xl border border-border/60 bg-foreground/[0.035] p-2",
            collapsed && "flex-col gap-1.5 px-1 py-2",
          )}
        >
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-[11px] font-bold text-white shadow-glow-sm",
              CURRENT_USER.avatarGradient,
            )}
            aria-hidden="true"
          >
            {CURRENT_USER.initials}
          </span>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold leading-4 text-foreground">{CURRENT_USER.name}</p>
              <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {CURRENT_USER.role}
              </p>
            </div>
          ) : null}
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {!collapsed ? (
          <div className="mt-2.5 flex items-center justify-between px-1.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground/70">
            <span>{CURRENT_USER.plan}</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden="true" />
              Demo data
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MobileNav() {
  const pathname = usePathname();
  const { setNavOpen } = useUI();
  const items = ["/dashboard", "/markets", "/trade", "/portfolio"]
    .map((href) => ALL_NAV_ITEMS.find((item) => item.href === href))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/88 pb-[env(safe-area-inset-bottom)] shadow-[0_-18px_40px_-20px_rgba(0,0,0,0.55)] backdrop-blur-2xl md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1.5">
        {items.map((item) => {
          const active = isNavItemActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              <span
                className={cn(
                  "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                  active ? "bg-primary/15 text-primary shadow-glow-sm" : "text-muted-foreground",
                )}
              >
                <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <span className={active ? "text-primary" : "text-muted-foreground"}>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setNavOpen(true)}
          className="flex min-h-[48px] min-w-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          aria-label="Open full navigation menu"
        >
          <span className="flex h-7 w-12 items-center justify-center rounded-full">
            <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
          More
        </button>
      </div>
    </nav>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const isTablet = useIsTablet();
  const { sidebarCollapsed, toggleSidebar, navOpen, setNavOpen } = useUI();

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setNavOpen(false);
  }, [pathname, setNavOpen]);

  // Escape closes the drawer.
  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [navOpen, setNavOpen]);

  const railCollapsed = isTablet || sidebarCollapsed;

  return (
    <>
      {!isMobile ? (
        <aside
          className={cn(
            "sticky top-0 z-40 hidden h-screen shrink-0 border-r border-border/60 bg-background/70 backdrop-blur-2xl transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] supports-[backdrop-filter]:bg-background/45 md:flex",
            railCollapsed ? "w-[72px]" : "w-[240px]",
          )}
        >
          <div className="h-full w-full">
            <SidebarContent
              collapsed={railCollapsed}
              onToggle={isTablet ? () => setNavOpen(true) : toggleSidebar}
              onNavigate={() => setNavOpen(false)}
            />
          </div>
        </aside>
      ) : null}

      <AnimatePresence>
        {navOpen && (isMobile || isTablet) ? (
          <motion.div
            key="nav-drawer"
            className="fixed inset-0 z-[100]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="absolute inset-0 bg-black/65 backdrop-blur-sm"
              onClick={() => setNavOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="glass-raised relative z-10 flex h-full w-[280px] max-w-[86vw] flex-col overflow-hidden rounded-r-3xl border-y-0 border-l-0 !bg-background/92"
            >
              <SidebarContent
                collapsed={false}
                overlay
                onToggle={() => setNavOpen(false)}
                onNavigate={() => setNavOpen(false)}
              />
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <MobileNav />
    </>
  );
}
