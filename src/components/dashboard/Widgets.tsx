"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Cpu,
  Globe,
  ListChecks,
  Radio,
  RefreshCw,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { CalendarEvent, SystemService, TaskItem } from "@/lib/types";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionHeading } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelSkeleton } from "@/components/ui/Skeletons";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn, formatCompactCurrency } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Task list
// ---------------------------------------------------------------------------
const PRIORITY_META: Record<TaskItem["priority"], { label: string; dot: string; text: string }> = {
  high: { label: "High", dot: "bg-danger", text: "text-danger" },
  medium: { label: "Medium", dot: "bg-warning", text: "text-warning" },
  low: { label: "Low", dot: "bg-info", text: "text-info" },
};

export function TaskList({
  initialTasks,
  isLoading = false,
  className,
}: {
  initialTasks?: TaskItem[];
  isLoading?: boolean;
  className?: string;
}) {
  const [tasks, setTasks] = useState<TaskItem[]>([]);

  useEffect(() => {
    if (!initialTasks) return;
    try {
      const raw = window.localStorage.getItem("nexus-task-state");
      const stored = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
      setTasks(
        initialTasks.map((task) => ({
          ...task,
          done: typeof stored[task.id] === "boolean" ? stored[task.id] : task.done,
        })),
      );
    } catch {
      setTasks(initialTasks);
    }
  }, [initialTasks]);

  const toggleTask = (id: string) => {
    setTasks((previous) => {
      const next = previous.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
      try {
        window.localStorage.setItem(
          "nexus-task-state",
          JSON.stringify(Object.fromEntries(next.map((task) => [task.id, task.done]))),
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <GlassPanel hover className={cn("flex h-full min-w-0 flex-col p-4 sm:p-5", className)}>
      <SectionHeading
        icon={ListChecks}
        eyebrow="Execution checklist"
        title="Today's playbook"
        action={
          total > 0 ? (
            <span className="rounded-full border border-primary/30 bg-primary/10 px-2 py-1 font-mono text-[10px] font-semibold text-primary">
              {done}/{total} done
            </span>
          ) : undefined
        }
      />

      <div className="mt-4 flex-1 border-t border-border/45 pt-3">
        {isLoading ? (
          <PanelSkeleton lines={4} />
        ) : tasks.length === 0 ? (
          <EmptyState
            compact
            icon={ListChecks}
            title="No tasks for today"
            description="Add items to your playbook to track risk checks and rebalances."
          />
        ) : (
          <ul className="space-y-1">
            {tasks.map((task) => {
              const priority = PRIORITY_META[task.priority];
              return (
                <li key={task.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    onClick={() => toggleTask(task.id)}
                    className="flex min-h-[44px] w-full items-start gap-2.5 rounded-xl px-1.5 py-1.5 text-left transition-colors hover:bg-foreground/[0.035] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-200",
                        task.done
                          ? "border-primary bg-primary text-primary-foreground shadow-glow-sm"
                          : "border-border bg-foreground/[0.03] text-transparent",
                      )}
                      aria-hidden="true"
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block text-xs leading-5 transition-colors",
                          task.done ? "text-muted-foreground line-through" : "font-medium text-foreground",
                        )}
                      >
                        {task.label}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75">
                        <span className={cn("inline-flex items-center gap-1", priority.text)}>
                          <span className={cn("h-1.5 w-1.5 rounded-full", priority.dot)} aria-hidden="true" />
                          {priority.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{task.due}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {total > 0 && !isLoading ? (
        <div className="mt-3 border-t border-border/45 pt-3">
          <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>{progress === 100 ? "Playbook cleared" : `${total - done} remaining`}</span>
            <span className="tabular font-mono text-[10px] font-semibold text-foreground">{progress}%</span>
          </div>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-foreground/[0.07]"
            role="progressbar"
            aria-label="Playbook completion"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary via-primary to-secondary transition-[width] duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}
    </GlassPanel>
  );
}

// ---------------------------------------------------------------------------
// Flip card: market pulse / signal brief
// ---------------------------------------------------------------------------
export function MarketPulseCard({
  fearGreed = 72,
  btcDominance = 54.8,
  className,
}: {
  fearGreed?: number;
  btcDominance?: number;
  className?: string;
}) {
  const [flipped, setFlipped] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const toggle = () => setFlipped((previous) => !previous);
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  };

  const signals = [
    { tone: "bg-success", text: "Momentum favours large-cap Layer 1 assets." },
    { tone: "bg-info", text: "Perp funding is neutral — no squeeze setup." },
    { tone: "bg-warning", text: "Watch the $95.2k BTC level into FOMC minutes." },
  ];

  return (
    <div className={cn("h-[234px] w-full [perspective:1400px]", className)}>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={
          flipped
            ? "Market pulse card. Showing signal brief. Activate to flip back."
            : "Market pulse card. Showing sentiment summary. Activate to flip for the signal brief."
        }
        onClick={toggle}
        onKeyDown={handleKeyDown}
        className="group relative block h-full w-full cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div
          className="relative h-full w-full [transform-style:preserve-3d] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transitionDuration: reduce ? "0ms" : undefined,
          }}
        >
          {/* Front */}
          <GlassPanel
            corners
            hover
            className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl p-4 [backface-visibility:hidden] sm:p-5"
            aria-hidden={flipped}
          >
            <span
              className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-secondary/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-secondary/30 bg-secondary/10 text-secondary">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="hud-label !text-[9px]">Market pulse</p>
                  <p className="text-[13px] font-semibold text-foreground">Risk-on sentiment</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground/75">
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Flip
              </span>
            </div>

            <div className="relative mt-3.5 flex flex-1 items-center gap-4">
              <div
                className="relative h-[104px] w-[104px] shrink-0 rounded-full"
                style={{
                  background: `conic-gradient(hsl(var(--warning)) ${Math.max(0, Math.min(100, fearGreed)) * 3.6}deg, hsl(var(--foreground) / 0.08) 0deg)`,
                }}
                role="img"
                aria-label={`Fear and greed index: ${fearGreed} out of 100, greed`}
              >
                <div className="absolute inset-[7px] flex flex-col items-center justify-center rounded-full bg-background/85 shadow-[inset_0_0_18px_rgba(0,0,0,0.25)]">
                  <span className="tabular text-[1.7rem] font-bold leading-none text-foreground">{fearGreed}</span>
                  <span className="mt-1 font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-warning">
                    Greed
                  </span>
                </div>
              </div>

              <dl className="min-w-0 flex-1 space-y-2">
                {[
                  ["BTC dominance", `${btcDominance.toFixed(1)}%`],
                  ["Funding rate", "+0.011%"],
                  ["Long / short", "1.18"],
                  ["Open interest", formatCompactCurrency(38_400_000_000)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-2">
                    <dt className="truncate text-[10px] uppercase tracking-wider text-muted-foreground">{label}</dt>
                    <dd className="tabular shrink-0 font-mono text-[11px] font-semibold text-foreground">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <p className="mt-2 text-[10px] leading-4 text-muted-foreground/80">
              Sentiment gauge is simulated. Activate the card for the signal brief.
            </p>
          </GlassPanel>

          {/* Back */}
          <GlassPanel
            corners
            hover
            className="absolute inset-0 flex flex-col overflow-hidden rounded-3xl p-4 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-5"
            aria-hidden={!flipped}
          >
            <span
              className="pointer-events-none absolute -left-8 -top-10 h-28 w-28 rounded-full bg-primary/20 blur-3xl"
              aria-hidden="true"
            />
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="hud-label !text-[9px]">Signal brief</p>
                  <p className="text-[13px] font-semibold text-foreground">Three things that matter</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground/75">
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                Back
              </span>
            </div>

            <ul className="relative mt-4 flex-1 space-y-2.5">
              {signals.map((signal, index) => (
                <li key={signal.text} className="flex items-start gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-border/70 bg-foreground/[0.04] font-mono text-[9px] font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                  <span className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                    <span className={cn("mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full", signal.tone)} aria-hidden="true" />
                    {signal.text}
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-2 border-t border-border/45 pt-2.5 text-[10px] leading-4 text-muted-foreground/80">
              Simulated research. Not financial advice.
            </p>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// System health
// ---------------------------------------------------------------------------
const SERVICE_ICONS: Record<SystemService["icon"], LucideIcon> = {
  cpu: Cpu,
  radio: Radio,
  zap: Zap,
  globe: Globe,
};

export function SystemStatus({
  services,
  isLoading = false,
  className,
}: {
  services?: SystemService[];
  isLoading?: boolean;
  className?: string;
}) {
  const degradedCount = services?.filter((service) => service.status !== "operational").length ?? 0;

  return (
    <GlassPanel hover className={cn("min-w-0 p-4 sm:p-5", className)}>
      <SectionHeading
        icon={Cpu}
        eyebrow="Infrastructure"
        title="System health"
        action={
          services && services.length > 0 ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider",
                degradedCount === 0
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-warning/30 bg-warning/10 text-warning",
              )}
            >
              <span
                className={cn("h-1.5 w-1.5 rounded-full", degradedCount === 0 ? "bg-success" : "bg-warning")}
                aria-hidden="true"
              />
              {degradedCount === 0 ? "All normal" : `${degradedCount} degraded`}
            </span>
          ) : undefined
        }
      />

      <div className="mt-4 border-t border-border/45 pt-4">
        {isLoading ? (
          <PanelSkeleton lines={4} />
        ) : !services || services.length === 0 ? (
          <EmptyState
            compact
            icon={Cpu}
            title="No service telemetry"
            description="Health checks will appear here once the status feed comes online."
          />
        ) : (
          <ul className="space-y-3">
            {services.map((service) => {
              const Icon = SERVICE_ICONS[service.icon] ?? Cpu;
              const healthy = service.status === "operational";
              return (
                <li key={service.name} className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                      healthy
                        ? "border-success/25 bg-success/[0.08] text-success"
                        : "border-warning/30 bg-warning/10 text-warning",
                    )}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-foreground">{service.name}</p>
                      <StatusBadge
                        status={service.status}
                        className="shrink-0 px-1.5 py-0 text-[9px] tracking-wide"
                      />
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/[0.07]">
                        <div
                          className={cn(
                            "h-full rounded-full transition-[width] duration-700",
                            healthy ? "bg-success" : "bg-warning",
                          )}
                          style={{ width: `${Math.min(100, service.uptime)}%` }}
                        />
                      </div>
                      <span className="tabular shrink-0 font-mono text-[10px] text-muted-foreground">
                        {service.latency}ms · {service.uptime.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {!isLoading && services && services.length > 0 ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/45 pt-3 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
          <span>Demo telemetry</span>
          <span>4 regions · 12ms median</span>
        </div>
      ) : null}
    </GlassPanel>
  );
}

// ---------------------------------------------------------------------------
// Economic calendar
// ---------------------------------------------------------------------------
const IMPACT_META: Record<CalendarEvent["impact"], { label: string; className: string; dot: string }> = {
  high: { label: "High impact", className: "text-danger", dot: "bg-danger" },
  medium: { label: "Medium impact", className: "text-warning", dot: "bg-warning" },
  low: { label: "Low impact", className: "text-info", dot: "bg-info" },
};

const KIND_LABELS: Record<CalendarEvent["kind"], string> = {
  macro: "Macro",
  unlock: "Token unlock",
  listing: "Listing",
  expiry: "Expiry",
};

export function CalendarWidget({
  events,
  isLoading = false,
  className,
}: {
  events?: CalendarEvent[];
  isLoading?: boolean;
  className?: string;
}) {
  const visible = events?.slice(0, 5) ?? [];

  return (
    <GlassPanel hover className={cn("min-w-0 p-4 sm:p-5", className)}>
      <SectionHeading
        icon={CalendarDays}
        eyebrow="On the radar"
        title="Economic calendar"
        subtitle="Scheduled events that can move the tape"
      />

      <div className="mt-4 border-t border-border/45 pt-4">
        {isLoading ? (
          <PanelSkeleton lines={4} />
        ) : visible.length === 0 ? (
          <EmptyState
            compact
            icon={CalendarDays}
            title="No upcoming events"
            description="Macro releases and token unlocks will show up here."
          />
        ) : (
          <ul className="space-y-2">
            {visible.map((event) => {
              const impact = IMPACT_META[event.impact];
              const [month, day] = event.date.split(" ");
              return (
                <li
                  key={event.id}
                  className="flex items-center gap-3 rounded-xl border border-border/50 bg-foreground/[0.022] p-2.5 transition-colors hover:border-primary/25 hover:bg-foreground/[0.04]"
                >
                  <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-border/70 bg-background/45">
                    <span className="font-mono text-[9px] font-semibold uppercase leading-none tracking-wider text-primary">
                      {month}
                    </span>
                    <span className="mt-1 text-sm font-bold leading-none text-foreground">{day}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-foreground">{event.title}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75">
                      <span>{event.time}</span>
                      <span aria-hidden="true">·</span>
                      <span>{KIND_LABELS[event.kind]}</span>
                    </p>
                  </div>
                  <span
                    className={cn(
                      "hidden shrink-0 items-center gap-1 font-mono text-[9px] font-semibold uppercase tracking-wider min-[420px]:inline-flex",
                      impact.className,
                    )}
                    title={impact.label}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", impact.dot)} aria-hidden="true" />
                    {event.impact}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </GlassPanel>
  );
}

export function WidgetsStagger({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="min-w-0"
    >
      {children}
    </motion.div>
  );
}
