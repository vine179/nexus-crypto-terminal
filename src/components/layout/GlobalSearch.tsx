"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowRight,
  Command,
  CornerDownLeft,
  Moon,
  PanelLeftClose,
  Search,
  SearchX,
  Sun,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { EmptyState } from "@/components/ui/EmptyState";
import { useUI } from "@/components/providers";
import { ALL_NAV_ITEMS } from "@/lib/navigation";
import { getBaseAssets } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface PaletteItem {
  id: string;
  label: string;
  sub: string;
  kind: "Page" | "Asset" | "Action";
  icon?: LucideIcon;
  symbol?: string;
  color?: string;
  href?: string;
  action?: () => void;
}

export function GlobalSearch() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toggleSidebar, toast } = useUI();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [shortcut, setShortcut] = useState("Ctrl K");
  const inputRef = useRef<HTMLInputElement>(null);

  const assets = useMemo(() => getBaseAssets(), []);

  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
      setShortcut("⌘K");
    }
  }, []);

  useEffect(() => {
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((previous) => !previous);
      }
    };
    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
    }
  }, [open]);

  const results = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const match = (text: string) => !q || text.toLowerCase().includes(q);

    const pageItems: PaletteItem[] = ALL_NAV_ITEMS.filter(
      (item) => match(item.label) || match(item.description),
    ).map((item) => ({
      id: `page-${item.href}`,
      label: item.label,
      sub: item.description,
      kind: "Page",
      icon: item.icon,
      href: item.href,
    }));

    const assetItems: PaletteItem[] = assets
      .filter((asset) => match(asset.symbol) || match(asset.name) || match(asset.category))
      .slice(0, q ? 6 : 5)
      .map((asset) => ({
        id: `asset-${asset.symbol}`,
        label: `${asset.symbol} · ${asset.name}`,
        sub: `${asset.category} · ${asset.status === "live" ? "Live market" : asset.status}`,
        kind: "Asset",
        symbol: asset.symbol,
        color: asset.color,
        href: `/markets/${asset.symbol}`,
      }));

    const allActions: PaletteItem[] = [
      {
        id: "action-trade",
        label: "Open trade ticket",
        sub: "Jump to the order entry terminal",
        kind: "Action",
        icon: TrendingUp,
        href: "/trade",
      },
      {
        id: "action-theme",
        label: theme === "light" ? "Switch to dark mode" : "Switch to light mode",
        sub: "Change the interface appearance",
        kind: "Action",
        icon: theme === "light" ? Moon : Sun,
        action: () => {
          setTheme(theme === "light" ? "dark" : "light");
          toast({
            title: theme === "light" ? "Dark mode active" : "Light mode active",
            variant: "info",
          });
        },
      },
      {
        id: "action-sidebar",
        label: "Toggle sidebar",
        sub: "Collapse or expand the navigation rail",
        kind: "Action",
        icon: PanelLeftClose,
        action: () => toggleSidebar(),
      },
    ];
    const actions = allActions.filter((item) => match(item.label) || match(item.sub));

    return [...pageItems, ...assetItems, ...actions];
  }, [assets, query, theme, setTheme, toast, toggleSidebar]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const id = `palette-option-${activeIndex}`;
    const element = document.getElementById(id);
    element?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const close = () => setOpen(false);

  const selectItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    setOpen(false);
    setQuery("");
    if (item.action) {
      item.action();
      return;
    }
    if (item.href) router.push(item.href);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((previous) => (results.length === 0 ? 0 : (previous + 1) % results.length));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((previous) =>
        results.length === 0 ? 0 : (previous - 1 + results.length) % results.length,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      selectItem(results[activeIndex]);
    }
  };

  let runningIndex = -1;
  const renderGroup = (kind: PaletteItem["kind"], title: string) => {
    const items = results.filter((item) => item.kind === kind);
    if (items.length === 0) return null;
    return (
      <div key={kind} className="mb-2 last:mb-0">
        <p className="hud-label px-3 pb-1.5 pt-2">{title}</p>
        <div role="group" aria-label={title}>
          {items.map((item) => {
            runningIndex += 1;
            const index = runningIndex;
            const Icon = item.icon;
            const selected = index === activeIndex;
            return (
              <button
                key={item.id}
                id={`palette-option-${index}`}
                type="button"
                role="option"
                aria-selected={selected}
                onMouseMove={() => setActiveIndex(index)}
                onClick={() => selectItem(item)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none",
                  selected ? "bg-primary/12" : "hover:bg-foreground/[0.05]",
                )}
              >
                {item.kind === "Asset" && item.symbol ? (
                  <CoinIcon symbol={item.symbol} color={item.color ?? "hsl(var(--primary))"} size="sm" />
                ) : (
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                      selected
                        ? "border-primary/35 bg-primary/12 text-primary"
                        : "border-border/70 bg-foreground/[0.04] text-muted-foreground",
                    )}
                  >
                    {Icon ? <Icon className="h-4 w-4" aria-hidden="true" /> : <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-foreground">{item.label}</span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">{item.sub}</span>
                </span>
                <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-wider text-muted-foreground/70 sm:block">
                  {item.kind}
                </span>
                {selected ? (
                  <CornerDownLeft className="hidden h-3.5 w-3.5 shrink-0 text-primary sm:block" aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open command palette and search (${shortcut})`}
        aria-haspopup="dialog"
        className="hidden h-10 w-[210px] items-center gap-2.5 rounded-xl border border-border/70 bg-foreground/[0.035] px-3 text-left text-sm text-muted-foreground transition-all hover:border-primary/35 hover:bg-foreground/[0.055] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 md:flex lg:w-[230px] 2xl:w-[280px]"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-[13px]">Search markets, pages…</span>
        <kbd className="inline-flex h-6 shrink-0 items-center gap-0.5 rounded-md border border-border/80 bg-background/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          {shortcut}
        </kbd>
      </button>

      {/* Mobile trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search markets, pages and actions"
        aria-haspopup="dialog"
        className="flex h-11 w-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 md:hidden"
      >
        <Search className="h-[18px] w-[18px]" aria-hidden="true" />
      </button>

      <Modal
        open={open}
        onClose={close}
        title="Command palette"
        description="Search markets, jump between pages, or run a quick action."
        size="lg"
      >
        <div className="glass-inset flex items-center gap-2.5 rounded-2xl px-3.5">
          <Search className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <input
            ref={inputRef}
            data-autofocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results.length > 0 ? `palette-option-${activeIndex}` : undefined}
            aria-label="Search markets, pages and actions"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder="Type a symbol, page or command…"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
          <kbd className="hidden h-6 shrink-0 items-center rounded-md border border-border/80 bg-background/50 px-1.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
            esc
          </kbd>
        </div>

        <div
          id="palette-results"
          role="listbox"
          aria-label="Search results"
          className="mt-3 max-h-[46vh] min-h-[120px] overflow-y-auto pr-1 sm:max-h-[420px]"
        >
          {results.length === 0 ? (
            <EmptyState
              compact
              icon={SearchX}
              title="No matches found"
              description={`Nothing matched “${query.trim()}”. Try a ticker like BTC, or a page name like Analytics.`}
              className="border-0 bg-transparent"
            />
          ) : (
            <>
              {renderGroup("Page", "Pages")}
              {renderGroup("Asset", "Markets")}
              {renderGroup("Action", "Quick actions")}
            </>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-border/60 pt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Command className="h-3 w-3" aria-hidden="true" />
            {results.length} result{results.length === 1 ? "" : "s"}
          </span>
          <span className="hidden items-center gap-3 sm:inline-flex">
            <span>↑↓ Navigate</span>
            <span>↵ Open</span>
          </span>
        </div>
      </Modal>
    </>
  );
}
