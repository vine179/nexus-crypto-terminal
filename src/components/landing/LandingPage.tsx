"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CandlestickChart,
  Check,
  LayoutDashboard,
  LineChart,
  Menu,
  Palette,
  Plus,
  Radar,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Pill } from "@/components/ui/StatusBadge";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { Sparkline } from "@/components/ui/Sparkline";
import { TiltCard } from "@/components/ui/TiltCard";
import { TerminalPreview } from "@/components/landing/TerminalPreview";
import { SignupModal } from "@/components/landing/SignupModal";
import { LandingThemeToggle } from "@/components/landing/LandingThemeToggle";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#benefits", label: "Benefits" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

const MARQUEE_ITEMS = [
  "10,000+ markets tracked",
  "Paper trading with zero real risk",
  "Portfolio & risk analytics",
  "One-ticket order execution",
  "Smart alerts & activity feed",
  "3 signal themes",
  "Dark & light modes",
  "Built for every screen",
];

const STATS: { value: ReactNode; label: string; hint: string }[] = [
  {
    value: (
      <>
        <AnimatedNumber value={10000} digits={0} />+
      </>
    ),
    label: "Markets to scan",
    hint: "Crypto, DeFi, AI and more",
  },
  {
    value: "24/7",
    label: "Simulated feed",
    hint: "Always on, never sleeps",
  },
  {
    value: <AnimatedNumber value={3} digits={0} />,
    label: "Signal themes",
    hint: "Dark & light modes included",
  },
  {
    value: <AnimatedNumber value={0} format="currency" digits={0} />,
    label: "Cost to start",
    hint: "Free forever · No card",
  },
];

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  tags: string[];
  iconClass: string;
  glowClass: string;
}

const FEATURES: Feature[] = [
  {
    icon: Radar,
    title: "Scan 10,000 markets at once.",
    description:
      "Search, filter and sort every instrument with fast server-style pagination. Spot movers by sector, status or 24h momentum.",
    tags: ["Market scanner", "Server paging"],
    iconClass: "border-primary/30 bg-primary/12 text-primary",
    glowClass: "bg-primary/20",
  },
  {
    icon: CandlestickChart,
    title: "Charts that tell the story.",
    description:
      "Move from 24H to 1Y, read allocation maps, monthly returns and intraday P&L without leaving the flow.",
    tags: ["7 ranges", "Allocation map"],
    iconClass: "border-secondary/30 bg-secondary/12 text-secondary",
    glowClass: "bg-secondary/20",
  },
  {
    icon: Zap,
    title: "One-ticket execution.",
    description:
      "Buy or sell with market, limit or stop orders. Review fees and order value before a simulated fill lands in your order log.",
    tags: ["Market · Limit · Stop", "Paper trading"],
    iconClass: "border-warning/30 bg-warning/12 text-warning",
    glowClass: "bg-warning/20",
  },
  {
    icon: ShieldCheck,
    title: "Risk before reward.",
    description:
      "Track Sharpe, Sortino, drawdown, beta and value at risk. See which strategy engine is pulling its weight.",
    tags: ["Sharpe 2.41", "Attribution"],
    iconClass: "border-success/30 bg-success/12 text-success",
    glowClass: "bg-success/20",
  },
  {
    icon: BellRing,
    title: "Signals that reach you.",
    description:
      "Price alerts, fill events and risk notices arrive in one filterable stream. Choose which events reach your devices.",
    tags: ["Alert routing", "Audit trail"],
    iconClass: "border-info/30 bg-info/12 text-info",
    glowClass: "bg-info/20",
  },
  {
    icon: Palette,
    title: "Make it feel like yours.",
    description:
      "Pick dark or light mode and switch between 3 accent themes. The 3D background follows your signal colour in real time.",
    tags: ["Dark / Light", "3D backdrop"],
    iconClass: "border-chart-4/30 bg-chart-4/12 text-chart-4",
    glowClass: "bg-chart-4/20",
  },
];

const BENEFITS: Feature[] = [
  {
    icon: Target,
    title: "Practice without pressure.",
    description:
      "Start with simulated funds and a full demo feed. Test market, limit and stop orders before real capital is on the line.",
    tags: ["Paper trading"],
    iconClass: "border-primary/30 bg-primary/12 text-primary",
    glowClass: "bg-primary/20",
  },
  {
    icon: LayoutDashboard,
    title: "See the whole picture.",
    description:
      "Portfolio, markets, risk and activity share one shell. Command search and keyboard shortcuts keep every view close.",
    tags: ["One command center"],
    iconClass: "border-secondary/30 bg-secondary/12 text-secondary",
    glowClass: "bg-secondary/20",
  },
  {
    icon: TrendingUp,
    title: "Decide from evidence.",
    description:
      "Attribution, risk ratios and P&L curves turn raw price action into a clear read on what is working.",
    tags: ["Sharpe · Sortino · VaR"],
    iconClass: "border-success/30 bg-success/12 text-success",
    glowClass: "bg-success/20",
  },
];

const STEPS = [
  {
    number: "01",
    icon: LayoutDashboard,
    title: "Create your free account",
    description:
      "Enter a name, email and password. No card, no wallet connection and no waiting list.",
    tag: "About 20 seconds",
  },
  {
    number: "02",
    icon: Wallet,
    title: "Open your demo desk",
    description:
      "Land in a ready-made terminal with simulated funds, 10,000+ markets and a live-style feed.",
    tag: "Instant access",
  },
  {
    number: "03",
    icon: LineChart,
    title: "Test ideas and track risk",
    description:
      "Place paper trades, set alerts, switch themes and review returns, drawdowns and attribution as you go.",
    tag: "Zero real risk",
  },
];

const PRICING_FEATURES = [
  "10,000+ instruments",
  "Paper-trading account",
  "Market, limit & stop orders",
  "All chart ranges & allocation map",
  "Risk ratios & strategy attribution",
  "Smart alerts & activity feed",
  "Dark / light + 3 signal themes",
  "3D background & mobile terminal",
];

const FAQS = [
  {
    question: "Is NEXUS really free?",
    answer:
      "Yes. This demo lets you create an account and use every terminal view without a card or subscription. There is no trial countdown and no hidden plan.",
  },
  {
    question: "Do I need to connect a wallet or exchange?",
    answer:
      "No. NEXUS never asks for wallet keys, exchange credentials or bank details. Every balance, price and order is simulated inside the demo.",
  },
  {
    question: "Can I lose real money?",
    answer:
      "No. All prices, fills, fees and performance figures are simulated. Nothing you do here reaches a real market.",
  },
  {
    question: "What can I explore after sign-up?",
    answer:
      "You get the full command center: a 10,000+ instrument market scanner, asset pages, portfolio analytics, an order ticket with an order book, an activity stream and settings.",
  },
  {
    question: "Does it work on phones and tablets?",
    answer:
      "Yes. The terminal adapts to every screen: a full sidebar on desktop, an icon rail on tablet and a bottom bar with card lists on mobile.",
  },
  {
    question: "Can I change how it looks?",
    answer:
      "Yes. Pick dark or light mode and switch between 3 accent themes. Charts, highlights and the 3D background change colour with your theme.",
  },
];

const SECONDARY_BUTTON =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border/80 bg-foreground/[0.04] px-5 text-sm font-semibold text-foreground backdrop-blur transition-all hover:border-primary/45 hover:bg-primary/[0.08] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60";

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <span
        className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/45 bg-primary/10 text-primary shadow-glow-sm"
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 19V5l14 14V5" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-secondary shadow-[0_0_9px_hsl(var(--secondary))]" />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[13px] font-bold leading-none tracking-[0.26em] text-foreground">
          NEXUS
        </span>
        <span className="mt-1.5 block font-mono text-[8.5px] uppercase leading-none tracking-[0.22em] text-primary/85">
          Crypto terminal
        </span>
      </span>
    </span>
  );
}

function SectionIntro({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
}) {
  const centered = align === "center";
  return (
    <div className={cn("min-w-0", centered ? "mx-auto max-w-2xl text-center" : "max-w-xl")}>
      <Reveal>
        <p
          className={cn(
            "hud-label inline-flex items-center gap-2 text-primary/90",
            centered && "justify-center",
          )}
        >
          <span className="h-px w-6 bg-primary/50" aria-hidden="true" />
          {eyebrow}
        </p>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="mt-3 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]">
          {title}
        </h2>
      </Reveal>
      {description ? (
        <Reveal delay={0.1}>
          <p
            className={cn(
              "mt-4 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7",
              centered && "mx-auto max-w-xl",
            )}
          >
            {description}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Interactive showcase                                                      */
/* -------------------------------------------------------------------------- */

type ShowcaseId = "portfolio" | "markets" | "analytics";

const SHOWCASE_TABS: { id: ShowcaseId; label: string; hint: string; icon: LucideIcon }[] = [
  { id: "portfolio", label: "Portfolio", hint: "Positions & P&L", icon: Wallet },
  { id: "markets", label: "Markets", hint: "Scanner & movers", icon: CandlestickChart },
  { id: "analytics", label: "Analytics", hint: "Returns & risk", icon: LineChart },
];

const PREVIEW_SERIES = [
  38, 40, 39, 43, 42, 46, 45, 48, 51, 49, 54, 53, 57, 56, 60, 63, 61, 65, 68, 66, 71, 74, 72, 77,
  80, 84,
];

const PREVIEW_ALLOCATION = [
  { label: "BTC", value: "$119.7K", pct: 42.0, bar: "bg-chart-1" },
  { label: "ETH", value: "$67.0K", pct: 23.5, bar: "bg-chart-2" },
  { label: "SOL", value: "$33.6K", pct: 11.8, bar: "bg-chart-3" },
  { label: "Cash", value: "$9.6K", pct: 3.4, bar: "bg-muted-foreground" },
  { label: "Other", value: "$55.0K", pct: 19.3, bar: "bg-chart-4" },
];

const PREVIEW_MARKETS = [
  { symbol: "BTC", name: "Bitcoin", color: "#F7931A", price: "$94,218.42", change: "+2.84%", up: true },
  { symbol: "ETH", name: "Ethereum", color: "#627EEA", price: "$3,412.18", change: "-0.62%", up: false },
  { symbol: "SOL", name: "Solana", color: "#9945FF", price: "$188.34", change: "+4.91%", up: true },
  { symbol: "LINK", name: "Chainlink", color: "#2A5ADA", price: "$22.46", change: "-0.91%", up: false },
  { symbol: "SUI", name: "Sui", color: "#6FBCF0", price: "$3.42", change: "+7.18%", up: true },
];

const PREVIEW_RETURNS = [
  { month: "J", value: 2.4 },
  { month: "F", value: -1.2 },
  { month: "M", value: 3.1 },
  { month: "A", value: 1.2 },
  { month: "M", value: 4.6 },
  { month: "J", value: -0.9 },
  { month: "J", value: 2.8 },
  { month: "A", value: 3.7 },
  { month: "S", value: -2.1 },
  { month: "O", value: 5.2 },
  { month: "N", value: 2.9 },
  { month: "D", value: 4.0 },
];

const PREVIEW_RISK = [
  { label: "Sharpe", value: "2.41", tone: "text-primary" },
  { label: "Sortino", value: "3.18", tone: "text-success" },
  { label: "Max drawdown", value: "-6.24%", tone: "text-warning" },
  { label: "Volatility", value: "14.8%", tone: "text-foreground" },
];

function PortfolioPreview() {
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="hud-label !text-[9px]">Portfolio value</p>
          <AnimatedNumber
            value={284912.64}
            format="currency"
            digits={2}
            className="mt-1.5 block text-2xl font-bold leading-none tracking-tight text-foreground sm:text-[1.9rem]"
          />
        </div>
        <Pill tone="success">
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          +2.22% today
        </Pill>
      </div>

      <div className="relative mt-4 h-24 overflow-hidden rounded-xl border border-border/45 bg-background/30 p-2 sm:h-28">
        <div className="landing-dot-grid absolute inset-0 opacity-35" aria-hidden="true" />
        <Sparkline
          data={PREVIEW_SERIES}
          width={480}
          height={120}
          strokeWidth={2.2}
          className="relative h-full w-full"
          ariaLabel="Simulated portfolio equity curve"
        />
      </div>

      <div className="mt-4 space-y-2.5">
        {PREVIEW_ALLOCATION.map((row) => (
          <div key={row.label}>
            <div className="flex items-center justify-between gap-3 text-[11px]">
              <span className="font-medium text-foreground">{row.label}</span>
              <span className="tabular font-mono text-muted-foreground">
                {row.value} · {row.pct.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]">
              <div
                className={cn("h-full rounded-full", row.bar)}
                style={{ width: `${row.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MarketsPreview() {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="hud-label !text-[9px]">Market scanner</p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-foreground">
            10,000+ instruments, one list
          </h3>
        </div>
        <Pill tone="success">Live feed</Pill>
      </div>

      <ul className="mt-3 divide-y divide-border/45">
        {PREVIEW_MARKETS.map((row) => (
          <li key={row.symbol} className="flex items-center gap-2.5 py-2.5">
            <CoinIcon symbol={row.symbol} color={row.color} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs font-semibold tracking-wide text-foreground">
                {row.symbol}
                <span className="font-normal text-muted-foreground">/USD</span>
              </p>
              <p className="truncate text-[10px] text-muted-foreground">{row.name}</p>
            </div>
            <div className="text-right">
              <p className="tabular font-mono text-xs text-foreground">{row.price}</p>
              <p
                className={cn(
                  "tabular font-mono text-[10px] font-semibold",
                  row.up ? "text-success" : "text-danger",
                )}
              >
                {row.change}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-3 border-t border-border/45 pt-3 text-[11px] leading-5 text-muted-foreground">
        Search, sort, filter and export from the full scanner. New rows can be added in seconds.
      </p>
    </div>
  );
}

function AnalyticsPreview() {
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="hud-label !text-[9px]">Performance lab</p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-foreground">
            Monthly returns &amp; risk
          </h3>
        </div>
        <Pill tone="success">YTD +34.82%</Pill>
      </div>

      <div className="mt-4 rounded-xl border border-border/45 bg-background/30 p-3">
        <div className="flex h-24 items-end gap-1.5" aria-hidden="true">
          {PREVIEW_RETURNS.map((item, index) => (
            <div key={`${item.month}-${index}`} className="flex h-full flex-1 items-end">
              <div
                className={cn(
                  "w-full rounded-sm",
                  item.value >= 0 ? "bg-success/75" : "bg-danger/75",
                )}
                style={{ height: `${Math.max(10, (Math.abs(item.value) / 5.2) * 100)}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
          {PREVIEW_RETURNS.map((item, index) => (
            <span
              key={`${item.month}-label-${index}`}
              className="flex-1 text-center font-mono text-[9px] text-muted-foreground/70"
            >
              {item.month}
            </span>
          ))}
        </div>
        <p className="mt-2 text-center font-mono text-[9px] uppercase tracking-wider text-muted-foreground/70">
          Strategy vs benchmark · 12 months · simulated
        </p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {PREVIEW_RISK.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-border/50 bg-background/30 px-2.5 py-2"
          >
            <p className="font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
              {item.label}
            </p>
            <p className={cn("tabular mt-1 font-mono text-sm font-semibold", item.tone)}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
        See which strategy engine drives returns, then stress the numbers before you size the next
        paper trade.
      </p>
    </div>
  );
}

function ShowcasePreview({
  activeTab,
  onTabChange,
  tabRefs,
}: {
  activeTab: ShowcaseId;
  onTabChange: (id: ShowcaseId) => void;
  tabRefs: { current: Array<HTMLButtonElement | null> };
}) {
  const reduce = useReducedMotion() ?? false;

  const handleTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      next = (index + 1) % SHOWCASE_TABS.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      next = (index - 1 + SHOWCASE_TABS.length) % SHOWCASE_TABS.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = SHOWCASE_TABS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    onTabChange(SHOWCASE_TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <GlassPanel corners hover className="relative overflow-hidden rounded-[28px] p-3 sm:p-4">
      <span
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-secondary/10 blur-3xl"
        aria-hidden="true"
      />
      <span
        className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative flex items-center justify-between gap-2 px-2 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
          </span>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Live preview
          </span>
        </div>
        <Pill tone="primary">Interactive</Pill>
      </div>

      <div className="relative grid gap-3 lg:grid-cols-[188px_1fr]">
        <div
          role="tablist"
          aria-label="Terminal previews"
          aria-orientation="vertical"
          className="no-scrollbar flex gap-1.5 overflow-x-auto lg:flex-col"
        >
          {SHOWCASE_TABS.map((tab, index) => {
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`showcase-tab-${tab.id}`}
                aria-selected={active}
                aria-controls="showcase-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => onTabChange(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={cn(
                  "flex min-h-11 shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 lg:w-full",
                  active
                    ? "border-primary/40 bg-primary/[0.09] text-foreground shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.12)]"
                    : "border-border/55 bg-foreground/[0.02] text-muted-foreground hover:border-border hover:bg-foreground/[0.045] hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                    active
                      ? "border-primary/30 bg-primary/12 text-primary"
                      : "border-border/60 bg-foreground/[0.03]",
                  )}
                  aria-hidden="true"
                >
                  <tab.icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">{tab.label}</span>
                  <span className="mt-0.5 hidden text-[10px] leading-4 text-muted-foreground lg:block">
                    {tab.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id="showcase-panel"
          aria-labelledby={`showcase-tab-${activeTab}`}
          className="relative min-h-[356px] rounded-2xl border border-border/55 bg-background/35 p-4 sm:min-h-[380px] sm:p-5"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              {activeTab === "portfolio" ? (
                <PortfolioPreview />
              ) : activeTab === "markets" ? (
                <MarketsPreview />
              ) : (
                <AnalyticsPreview />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </GlassPanel>
  );
}

/* -------------------------------------------------------------------------- */
/*  Footer link column                                                        */
/* -------------------------------------------------------------------------- */

interface FooterLinkItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

function FooterColumn({ title, links }: { title: string; links: FooterLinkItem[] }) {
  return (
    <div className="min-w-0">
      <p className="hud-label mb-2.5 !text-foreground/65">{title}</p>
      <ul className="space-y-0.5">
        {links.map((link) => (
          <li key={link.label}>
            {link.href ? (
              link.href.startsWith("#") ? (
                <a
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:text-primary sm:min-h-9"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:text-primary sm:min-h-9"
                >
                  {link.label}
                </Link>
              )
            ) : (
              <button
                type="button"
                onClick={link.onClick}
                className="inline-flex min-h-11 items-center text-left text-sm font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:text-primary/80 sm:min-h-9"
              >
                {link.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Landing page                                                              */
/* -------------------------------------------------------------------------- */

export function LandingPage() {
  const [signupOpen, setSignupOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState<ShowcaseId>("portfolio");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!navOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navOpen]);

  const openSignup = () => {
    setNavOpen(false);
    setSignupOpen(true);
  };

  return (
    <div id="top" className="relative z-10 min-h-screen overflow-x-clip">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to main content
      </a>

      <ScrollProgress />

      {/* ------------------------------------------------------------------ */}
      {/*  Navigation                                                         */}
      {/* ------------------------------------------------------------------ */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[90] transition-all duration-300",
          scrolled || navOpen
            ? "border-b border-border/55 bg-background/80 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/60"
            : "border-b border-transparent bg-gradient-to-b from-background/85 via-background/40 to-transparent",
        )}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            aria-label="NEXUS home — back to top"
            onClick={() => setNavOpen(false)}
            className="shrink-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <Brand />
          </a>

          <nav aria-label="Landing page sections" className="hidden items-center gap-0.5 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="link-underline inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/dashboard"
              className="hidden h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 lg:inline-flex"
            >
              Open dashboard
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <LandingThemeToggle />
            <button
              type="button"
              onClick={openSignup}
              className="landing-cta inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:px-4 sm:text-sm"
            >
              Sign up free
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setNavOpen((previous) => !previous)}
              aria-label={navOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={navOpen}
              aria-controls="landing-mobile-menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-foreground/[0.035] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 lg:hidden"
            >
              {navOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {navOpen ? (
          <>
            <div
              className="fixed inset-0 top-[72px] z-[92] bg-black/45 backdrop-blur-sm lg:hidden"
              onClick={() => setNavOpen(false)}
              aria-hidden="true"
            />
            <div
              id="landing-mobile-menu"
              className="glass-raised fixed inset-x-3 top-[80px] z-[95] overflow-hidden rounded-2xl !bg-background p-3 shadow-2xl lg:hidden"
            >
              <nav aria-label="Mobile landing page sections">
                <ul>
                  {NAV_LINKS.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        onClick={() => setNavOpen(false)}
                        className="flex h-12 items-center justify-between rounded-xl px-3 text-sm font-medium text-foreground transition-colors hover:bg-foreground/[0.06] focus-visible:outline-none focus-visible:bg-foreground/[0.06]"
                      >
                        {link.label}
                        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-2 border-t border-border/50 pt-3">
                <Link
                  href="/dashboard"
                  onClick={() => setNavOpen(false)}
                  className="flex h-12 items-center justify-between rounded-xl border border-border/70 bg-foreground/[0.03] px-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  Open dashboard
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </>
        ) : null}
      </header>

      <main id="landing-main">
        {/* ---------------------------------------------------------------- */}
        {/*  Hero                                                            */}
        {/* ---------------------------------------------------------------- */}
        <section className="relative overflow-hidden pb-12 pt-28 sm:pb-16 sm:pt-32 lg:pb-20 lg:pt-36">
          <div
            className="landing-dot-grid pointer-events-none absolute inset-x-0 top-0 h-[34rem] opacity-50"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-[-8%] top-24 h-[34rem] w-[34rem] rounded-full bg-primary/[0.12] blur-[110px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute left-[-10%] top-72 h-[26rem] w-[26rem] rounded-full bg-secondary/[0.1] blur-[110px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/25 sm:via-background/55 sm:to-transparent"
            aria-hidden="true"
          />

          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:px-8 xl:gap-10">
            <div className="min-w-0">
              <Reveal>
                <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/[0.08] px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
                  </span>
                  Free forever · No credit card
                </span>
              </Reveal>

              <Reveal delay={0.06} y={26}>
                <h1 className="mt-5 text-balance text-[2.7rem] font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-6xl xl:text-[4.25rem]">
                  Trade the future.
                  <span className="block text-gradient">Start free.</span>
                </h1>
              </Reveal>

              <Reveal delay={0.12}>
                <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  NEXUS puts 10,000+ markets, pro charts, risk analytics and one-ticket trading in
                  a single glass command center. Open a free demo account and place your first
                  paper trade in under a minute.
                </p>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={openSignup}
                    className="landing-cta inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    Create free account
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <Link href="/dashboard" className={SECONDARY_BUTTON}>
                    <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
                    Explore live demo
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={0.24}>
                <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-muted-foreground">
                  {["No credit card", "Simulated demo funds", "Free forever"].map((item) => (
                    <li key={item} className="inline-flex items-center gap-2">
                      <span className="flex h-4 w-4 items-center justify-center rounded-full border border-success/35 bg-success/10 text-success">
                        <Check className="h-2.5 w-2.5" aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <Reveal delay={0.16} y={28} className="min-w-0">
              <TerminalPreview />
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Capability marquee                                              */}
        {/* ---------------------------------------------------------------- */}
        <div className="landing-fade-x relative overflow-hidden border-y border-border/45 bg-background/35 backdrop-blur-md">
          <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <div
                key={copy}
                className="flex items-center"
                aria-hidden={copy === 1 ? "true" : undefined}
              >
                {MARQUEE_ITEMS.map((item) => (
                  <span
                    key={`${copy}-${item}`}
                    className="flex shrink-0 items-center gap-3 px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-muted-foreground"
                  >
                    <Sparkles className="h-3 w-3 text-primary" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/*  Stats band                                                      */}
        {/* ---------------------------------------------------------------- */}
        <section aria-label="Terminal at a glance" className="relative py-12 sm:py-16">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <GlassPanel
                hover
                className="grid grid-cols-2 gap-y-6 rounded-3xl px-5 py-6 sm:px-8 lg:grid-cols-4 lg:gap-y-0"
              >
                {STATS.map((stat, index) => (
                  <div
                    key={stat.label}
                    className={cn(
                      "min-w-0 border-border/45",
                      index % 2 === 1 ? "border-l pl-4 sm:pl-6" : "lg:border-l lg:pl-6",
                      index === 0 && "lg:border-l-0 lg:pl-0",
                    )}
                  >
                    <p className="tabular font-display text-2xl font-bold leading-none tracking-tight text-foreground sm:text-3xl">
                      {stat.value}
                    </p>
                    <p className="mt-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary/90">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{stat.hint}</p>
                  </div>
                ))}
              </GlassPanel>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Features                                                        */}
        {/* ---------------------------------------------------------------- */}
        <section id="features" className="relative scroll-mt-24 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionIntro
              eyebrow="Inside the terminal"
              title={
                <>
                  Everything you need to trade{" "}
                  <span className="text-gradient">with clarity.</span>
                </>
              }
              description="Six core systems work as one. Scan the market, read the chart, size the order and check your risk — without changing tabs or losing context."
            />

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
              {FEATURES.map((feature, index) => (
                <Reveal key={feature.title} delay={(index % 3) * 0.06} y={22} className="h-full">
                  <TiltCard maxTilt={4.5} className="h-full" innerClassName="h-full rounded-3xl">
                    <GlassPanel
                      corners
                      hover
                      className="relative flex h-full flex-col overflow-hidden rounded-3xl p-5 sm:p-6"
                    >
                      <span
                        className={cn(
                          "pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full opacity-70 blur-3xl",
                          feature.glowClass,
                        )}
                        aria-hidden="true"
                      />
                      <div className="relative flex items-start justify-between gap-3">
                        <span
                          className={cn(
                            "flex h-11 w-11 items-center justify-center rounded-2xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]",
                            feature.iconClass,
                          )}
                          aria-hidden="true"
                        >
                          <feature.icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground/50">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <h3 className="relative mt-5 text-base font-semibold tracking-tight text-foreground sm:text-lg">
                        {feature.title}
                      </h3>
                      <p className="relative mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                        {feature.description}
                      </p>

                      <div className="relative mt-5 flex flex-wrap gap-1.5 border-t border-border/45 pt-4">
                        {feature.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-border/65 bg-foreground/[0.03] px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-wider text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </GlassPanel>
                  </TiltCard>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Benefits + interactive showcase                                 */}
        {/* ---------------------------------------------------------------- */}
        <section id="benefits" className="relative scroll-mt-24 py-16 sm:py-20 lg:py-24">
          <div
            className="pointer-events-none absolute left-[-12%] top-24 h-[28rem] w-[28rem] rounded-full bg-secondary/[0.08] blur-[120px]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40 sm:via-background/60 sm:to-transparent"
            aria-hidden="true"
          />
          <div className="relative mx-auto grid w-full max-w-7xl items-start gap-10 px-4 sm:px-6 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12 lg:px-8">
            <div className="min-w-0 lg:sticky lg:top-28">
              <SectionIntro
                align="left"
                eyebrow="Why traders stay"
                title={
                  <>
                    Less noise. More signal.{" "}
                    <span className="text-gradient">Zero risk to try.</span>
                  </>
                }
                description="A terminal should make the next decision easier. NEXUS removes the busywork and keeps the numbers you need in reach."
              />

              <div className="mt-8 space-y-5">
                {BENEFITS.map((benefit, index) => (
                  <Reveal key={benefit.title} delay={0.06 + index * 0.06}>
                    <div className="flex gap-4">
                      <span
                        className={cn(
                          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                          benefit.iconClass,
                        )}
                        aria-hidden="true"
                      >
                        <benefit.icon className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                            {benefit.title}
                          </h3>
                          <span className="rounded-full border border-border/65 bg-foreground/[0.03] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                            {benefit.tags[0]}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                          {benefit.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>

              <Reveal delay={0.26}>
                <button
                  type="button"
                  onClick={openSignup}
                  className="landing-cta mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  Create free account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </Reveal>
            </div>

            <Reveal delay={0.12} y={26} className="min-w-0">
              <ShowcasePreview
                activeTab={activeTab}
                onTabChange={setActiveTab}
                tabRefs={tabRefs}
              />
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  How it works                                                    */}
        {/* ---------------------------------------------------------------- */}
        <section id="how-it-works" className="relative scroll-mt-24 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionIntro
              eyebrow="How it works"
              title={
                <>
                  From sign-up to your first trade in{" "}
                  <span className="text-gradient">three steps.</span>
                </>
              }
              description="No wallet setup. No deposit. No waiting for approval. Open the desk and start exploring."
            />

            <div className="mt-10 grid gap-4 md:grid-cols-3 lg:mt-12">
              {STEPS.map((step, index) => (
                <Reveal key={step.number} delay={index * 0.08} y={22} className="h-full">
                  <GlassPanel
                    corners
                    hover
                    className="relative flex h-full flex-col overflow-hidden rounded-3xl p-5 sm:p-6"
                  >
                    <span
                      className="pointer-events-none absolute -right-2 -top-3 font-display text-[4.5rem] font-black leading-none text-primary/[0.09]"
                      aria-hidden="true"
                    >
                      {step.number}
                    </span>
                    <span
                      className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-glow-sm"
                      aria-hidden="true"
                    >
                      <step.icon className="h-5 w-5" />
                    </span>
                    <h3 className="relative mt-5 text-base font-semibold tracking-tight text-foreground sm:text-lg">
                      {step.title}
                    </h3>
                    <p className="relative mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                    <div className="relative mt-5 flex items-center gap-2 border-t border-border/45 pt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary/90">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {step.tag}
                    </div>
                  </GlassPanel>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Pricing                                                         */}
        {/* ---------------------------------------------------------------- */}
        <section id="pricing" className="relative scroll-mt-24 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionIntro
              eyebrow="Pricing"
              title={
                <>
                  Free to start. <span className="text-gradient">Free to stay.</span>
                </>
              }
              description="No trial timer. No credit card. Open the full terminal and learn the market at your own pace."
            />

            <Reveal delay={0.08} y={26} className="mt-10 lg:mt-12">
              <GlassPanel
                corners
                className="glow-ring-card landing-price-glow relative overflow-hidden rounded-[32px] p-1"
              >
                <div className="relative grid gap-8 overflow-hidden rounded-[28px] bg-background/55 p-5 sm:p-8 lg:grid-cols-[1fr_1.05fr] lg:p-10">
                  <div
                    className="landing-aurora pointer-events-none absolute inset-0 opacity-40"
                    aria-hidden="true"
                  />
                  <div
                    className="landing-dot-grid pointer-events-none absolute inset-0 opacity-25"
                    aria-hidden="true"
                  />

                  <div className="relative">
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone="success">Free forever</Pill>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                        No card required
                      </span>
                    </div>

                    <div className="mt-5 flex items-end gap-1.5">
                      <span className="font-display text-6xl font-black leading-none tracking-tight text-foreground">
                        $0
                      </span>
                      <span className="pb-1.5 text-sm text-muted-foreground">/ forever</span>
                    </div>

                    <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
                      A complete crypto command center for people who want to learn, test and refine
                      their process without risking real money.
                    </p>

                    <button
                      type="button"
                      onClick={openSignup}
                      className="landing-cta mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:w-auto"
                    >
                      Create free account
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <p className="mt-3 text-[11px] leading-5 text-muted-foreground/80">
                      Demo session only. No card details are requested.
                    </p>
                  </div>

                  <div className="relative rounded-2xl border border-border/55 bg-foreground/[0.025] p-4 sm:p-5">
                    <p className="hud-label">Everything included</p>
                    <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                      {PRICING_FEATURES.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-xs leading-5 text-muted-foreground"
                        >
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-success/35 bg-success/10 text-success">
                            <Check className="h-2.5 w-2.5" aria-hidden="true" />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex items-center gap-2 border-t border-border/45 pt-4 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                      Simulated funds · No real orders
                    </div>
                  </div>
                </div>
              </GlassPanel>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  FAQ                                                             */}
        {/* ---------------------------------------------------------------- */}
        <section id="faq" className="relative scroll-mt-24 py-16 sm:py-20 lg:py-24">
          <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
            <SectionIntro
              eyebrow="Questions"
              title={
                <>
                  Good to know <span className="text-gradient">before you start.</span>
                </>
              }
              description="Short answers to the things people ask first."
            />

            <div className="mt-9 space-y-2.5">
              {FAQS.map((faq, index) => {
                const open = openFaq === index;
                return (
                  <Reveal key={faq.question} delay={Math.min(index * 0.04, 0.2)} y={16}>
                    <GlassPanel
                      className={cn(
                        "overflow-hidden rounded-2xl transition-colors duration-200",
                        open && "border-primary/30",
                      )}
                    >
                      <h3>
                        <button
                          type="button"
                          id={`faq-button-${index}`}
                          aria-expanded={open}
                          aria-controls={`faq-panel-${index}`}
                          onClick={() => setOpenFaq(open ? null : index)}
                          className="flex min-h-[56px] w-full items-center justify-between gap-4 px-4 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/60 sm:px-5"
                        >
                          <span className="text-sm font-semibold text-foreground sm:text-[15px]">
                            {faq.question}
                          </span>
                          <Plus
                            className={cn(
                              "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                              open && "rotate-45 text-primary",
                            )}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>
                      <div
                        id={`faq-panel-${index}`}
                        role="region"
                        aria-labelledby={`faq-button-${index}`}
                        aria-hidden={!open}
                        className={cn(
                          "grid transition-[grid-template-rows] duration-300 ease-out",
                          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <div className="overflow-hidden">
                          <p className="px-4 pb-4 text-sm leading-6 text-muted-foreground sm:px-5">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </GlassPanel>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Final CTA                                                       */}
        {/* ---------------------------------------------------------------- */}
        <section className="relative py-14 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <Reveal y={26}>
              <GlassPanel
                corners
                className="scan-overlay relative overflow-hidden rounded-[32px] px-5 py-12 text-center sm:px-10 sm:py-16"
              >
                <span
                  className="landing-aurora pointer-events-none absolute inset-0 opacity-70"
                  aria-hidden="true"
                />
                <span
                  className="landing-dot-grid pointer-events-none absolute inset-0 opacity-40"
                  aria-hidden="true"
                />
                <span
                  className="landing-shine pointer-events-none absolute inset-0"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute left-1/2 top-0 h-44 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-3xl"
                  aria-hidden="true"
                />

                <div className="relative mx-auto max-w-2xl">
                  <p className="hud-label inline-flex items-center justify-center gap-2 text-primary/90">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                    Ready when you are
                  </p>
                  <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-foreground sm:text-5xl sm:leading-[1.08]">
                    Stop watching from the sidelines.{" "}
                    <span className="text-gradient">Start in your terminal.</span>
                  </h2>
                  <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                    Create a free account in seconds. Explore 10,000+ markets, paper trade and track
                    your risk — all without a card.
                  </p>

                  <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={openSignup}
                      className="landing-cta inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                      Create free account
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <Link href="/dashboard" className={SECONDARY_BUTTON}>
                      Explore the live demo
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                    </Link>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                      Free forever
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                      No credit card
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                      Simulated funds only
                    </span>
                  </div>
                </div>
              </GlassPanel>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/*  Footer                                                          */}
        {/* ---------------------------------------------------------------- */}
        <footer className="relative border-t border-border/50 bg-background/40 backdrop-blur-xl">
          <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
              <div className="min-w-0">
                <a
                  href="#top"
                  aria-label="NEXUS home — back to top"
                  className="inline-flex rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <Brand />
                </a>
                <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
                  A futuristic crypto trading command center. Learn the market, test ideas and track
                  risk — all in one glass desk.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-success/25 bg-success/[0.08] px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-success">
                  <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                  </span>
                  Demo environment
                </div>
              </div>

              <FooterColumn
                title="Product"
                links={[
                  { label: "Overview", href: "/dashboard" },
                  { label: "Markets", href: "/markets" },
                  { label: "Portfolio", href: "/portfolio" },
                  { label: "Trade", href: "/trade" },
                  { label: "Analytics", href: "/analytics" },
                ]}
              />
              <FooterColumn
                title="Explore"
                links={[
                  { label: "Features", href: "#features" },
                  { label: "Benefits", href: "#benefits" },
                  { label: "How it works", href: "#how-it-works" },
                  { label: "Pricing", href: "#pricing" },
                  { label: "FAQ", href: "#faq" },
                ]}
              />
              <FooterColumn
                title="Account"
                links={[
                  { label: "Create free account", onClick: openSignup },
                  { label: "Open dashboard", href: "/dashboard" },
                  { label: "Activity", href: "/activity" },
                  { label: "Settings", href: "/settings" },
                ]}
              />
            </div>

            <div className="mt-10 flex flex-col gap-2.5 border-t border-border/45 pt-6 text-[11px] leading-5 text-muted-foreground/75 sm:flex-row sm:items-center sm:justify-between">
              <p>© 2026 NEXUS Terminal. Demo environment.</p>
              <p>Simulated market data · Not financial advice</p>
            </div>
          </div>
        </footer>
      </main>

      <SignupModal open={signupOpen} onClose={() => setSignupOpen(false)} />
    </div>
  );
}
