"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  BellRing,
  Check,
  Clock,
  Copy,
  Globe,
  KeyRound,
  Laptop,
  Lock,
  Mail,
  Palette,
  Plus,
  Save,
  ShieldCheck,
  Smartphone,
  Trash2,
  User,
  Activity,
  type LucideIcon,
} from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui/PageHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { Pill } from "@/components/ui/StatusBadge";
import { Reveal } from "@/components/ui/Reveal";
import { ACCENTS, useUI } from "@/components/providers";
import { useHasMounted } from "@/hooks/use-media-query";
import { CURRENT_USER } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const FIELD_CLASS =
  "glass-inset h-11 w-full rounded-xl px-3 text-sm text-foreground placeholder:text-muted-foreground/55 transition-shadow focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/25";

const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-muted-foreground";

const TIMEZONES = [
  "UTC (Coordinated Universal Time)",
  "America/New_York (ET)",
  "Europe/London (GMT)",
  "Asia/Singapore (SGT)",
  "Asia/Tokyo (JST)",
];

const CURRENCIES = [
  "USD — US Dollar",
  "EUR — Euro",
  "GBP — British Pound",
  "SGD — Singapore Dollar",
  "JPY — Japanese Yen",
];

const NOTIFICATION_RULES: { id: string; label: string; hint: string; icon: LucideIcon; defaultOn: boolean }[] = [
  { id: "priceAlerts", label: "Price alerts", hint: "When a watched instrument crosses a level you set", icon: BellRing, defaultOn: true },
  { id: "orderFills", label: "Order fills", hint: "Filled, partially filled and cancelled orders", icon: Activity, defaultOn: true },
  { id: "riskNotices", label: "Risk notices", hint: "Volatility spikes and concentration warnings", icon: ShieldCheck, defaultOn: true },
  { id: "weeklyReport", label: "Weekly report", hint: "A performance digest every Monday morning", icon: Mail, defaultOn: true },
  { id: "productUpdates", label: "Product updates", hint: "New features and terminal release notes", icon: Globe, defaultOn: false },
];

const CHANNELS: { id: string; label: string; hint: string }[] = [
  { id: "inApp", label: "In-app", hint: "Notification centre" },
  { id: "email", label: "Email", hint: CURRENT_USER.email },
  { id: "webhook", label: "Webhook", hint: "Signed JSON events" },
];

interface ApiKey {
  id: string;
  label: string;
  secret: string;
  scope: "Read" | "Read / Write";
  created: string;
  lastUsed: string;
}

const INITIAL_KEYS: ApiKey[] = [
  { id: "key-1", label: "Production read", secret: "nx_live_4f9a72c1e8b34d6fa0e2", scope: "Read", created: "Nov 12, 2026", lastUsed: "2 minutes ago" },
  { id: "key-2", label: "Trading bot", secret: "nx_live_a81c55e9d2f04b7c9a11", scope: "Read / Write", created: "Oct 28, 2026", lastUsed: "14 minutes ago" },
  { id: "key-3", label: "Analytics export", secret: "nx_read_92d1b7f4c6e84a0db3c7", scope: "Read", created: "Sep 04, 2026", lastUsed: "3 days ago" },
];

const INITIAL_SESSIONS = [
  {
    id: "session-1",
    device: "Chrome on Windows",
    detail: "Singapore · 203.0.113.24",
    time: "Active now",
    current: true,
    icon: Laptop,
  },
  {
    id: "session-2",
    device: "NEXUS iOS · iPhone 15",
    detail: "Tokyo · 198.51.100.12",
    time: "2 hours ago",
    current: false,
    icon: Smartphone,
  },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
    >
      <span
        className={cn(
          "relative flex h-7 w-12 items-center rounded-full border transition-colors duration-200",
          checked ? "border-primary/50 bg-primary/25" : "border-border/80 bg-foreground/[0.07]",
        )}
      >
        <span
          className={cn(
            "absolute left-1 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full shadow transition-transform duration-200",
            checked ? "translate-x-5 bg-primary" : "translate-x-0 bg-muted-foreground",
          )}
          aria-hidden="true"
        />
      </span>
    </button>
  );
}

function generateSecret() {
  const chars = "abcdef0123456789";
  let suffix = "";
  for (let index = 0; index < 20; index += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `nx_live_${suffix}`;
}

function maskSecret(secret: string) {
  return `${secret.slice(0, 8)}••••••••${secret.slice(-4)}`;
}

export function SettingsPageView() {
  const { theme, setTheme } = useTheme();
  const mounted = useHasMounted();
  const { accent, setAccent, toast } = useUI();

  // Profile
  const [name, setName] = useState(CURRENT_USER.name);
  const [email, setEmail] = useState(CURRENT_USER.email);
  const [role, setRole] = useState(CURRENT_USER.role);
  const [timezone, setTimezone] = useState(TIMEZONES[0]);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Notifications
  const [rules, setRules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(NOTIFICATION_RULES.map((rule) => [rule.id, rule.defaultOn])),
  );
  const [channels, setChannels] = useState<Record<string, boolean>>({
    inApp: true,
    email: true,
    webhook: false,
  });

  // API keys and sessions
  const [keys, setKeys] = useState<ApiKey[]>(INITIAL_KEYS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);

  const handleProfileSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError(null);
    if (name.trim().length < 2) {
      setProfileError("Enter a display name with at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setProfileError("Enter a valid email address.");
      return;
    }
    toast({
      title: "Profile saved",
      description: "Your operator details were updated for this demo session.",
      variant: "success",
    });
  };

  const saveNotifications = () => {
    toast({
      title: "Notification rules saved",
      description: "Alert routing was updated for this demo session.",
      variant: "success",
    });
  };

  const copyKey = async (key: ApiKey) => {
    try {
      await navigator.clipboard.writeText(key.secret);
      toast({
        title: "API key copied",
        description: "Treat keys like passwords. Never commit them to source control.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Clipboard access blocked",
        description: "Copy the key from a secure vault, or allow clipboard access for this site.",
        variant: "warning",
      });
    }
  };

  const createKey = () => {
    const newKey: ApiKey = {
      id: `key-${Date.now()}`,
      label: "New integration",
      secret: generateSecret(),
      scope: "Read",
      created: "Just now",
      lastUsed: "Never",
    };
    setKeys((previous) => [newKey, ...previous]);
    toast({
      title: "API key created",
      description: "Use the copy button to store the secret in your vault.",
      variant: "success",
    });
  };

  const revokeKey = (key: ApiKey) => {
    setKeys((previous) => previous.filter((item) => item.id !== key.id));
    toast({
      title: "API key revoked",
      description: `${key.label} can no longer authenticate in this demo session.`,
      variant: "warning",
    });
  };

  const signOutSession = (id: string) => {
    const session = sessions.find((item) => item.id === id);
    setSessions((previous) => previous.filter((item) => item.id !== id));
    if (session) {
      toast({
        title: "Session signed out",
        description: `${session.device} was removed from your active sessions.`,
        variant: "info",
      });
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Control room · Profile & preferences"
        title={
          <>
            Tune your <span className="text-gradient">terminal.</span>
          </>
        }
        description="Manage your operator profile, appearance, alert routing and API access. Demo preferences persist in this browser for the current session."
      >
        <span
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-3.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground"
          title="Demo environment settings"
        >
          <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" />
          Demo preferences
        </span>
        <Link
          href="/activity"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <Activity className="h-4 w-4" aria-hidden="true" />
          Activity log
        </Link>
      </PageHeader>

      <div className="grid min-w-0 gap-4 lg:grid-cols-12">
        {/* Left column */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7 2xl:col-span-8">
          {/* Profile */}
          <Reveal delay={0.02} y={18}>
            <GlassPanel hover className="p-4 sm:p-5">
              <SectionHeading
                icon={User}
                eyebrow="Operator"
                title="Profile"
                subtitle="How you appear across the terminal and reports"
                action={<Pill tone="primary">{CURRENT_USER.plan}</Pill>}
              />
              <form onSubmit={handleProfileSubmit} noValidate className="mt-4 border-t border-border/45 pt-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <span
                    className={cn(
                      "flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-bold text-white shadow-glow-sm",
                      CURRENT_USER.avatarGradient,
                    )}
                    aria-hidden="true"
                  >
                    {CURRENT_USER.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">{name || CURRENT_USER.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{role || CURRENT_USER.role} · Member since March 2024</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Pill tone="success">Verified</Pill>
                      <Pill tone="info">Pro terminal</Pill>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="settings-name" className={LABEL_CLASS}>
                      Display name
                    </label>
                    <input
                      id="settings-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-email" className={LABEL_CLASS}>
                      Email address
                    </label>
                    <input
                      id="settings-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      autoComplete="email"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-role" className={LABEL_CLASS}>
                      Role
                    </label>
                    <input
                      id="settings-role"
                      value={role}
                      onChange={(event) => setRole(event.target.value)}
                      autoComplete="organization-title"
                      className={FIELD_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="settings-timezone" className={LABEL_CLASS}>
                      Timezone
                    </label>
                    <select
                      id="settings-timezone"
                      value={timezone}
                      onChange={(event) => setTimezone(event.target.value)}
                      className={FIELD_CLASS}
                    >
                      {TIMEZONES.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="settings-currency" className={LABEL_CLASS}>
                      Base currency
                    </label>
                    <select
                      id="settings-currency"
                      value={currency}
                      onChange={(event) => setCurrency(event.target.value)}
                      className={FIELD_CLASS}
                    >
                      {CURRENCIES.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
                      Base currency affects display values only in this demo. Market quotes stay in USD.
                    </p>
                  </div>
                </div>

                {profileError ? (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-xs leading-5 text-danger"
                  >
                    {profileError}
                  </p>
                ) : null}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/45 pt-4">
                  <p className="text-[11px] leading-5 text-muted-foreground">
                    Profile changes apply to this demo session.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[0_0_26px_-8px_hsl(var(--primary))] transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Save profile
                  </button>
                </div>
              </form>
            </GlassPanel>
          </Reveal>

          {/* Appearance */}
          <Reveal delay={0.06} y={18}>
            <GlassPanel hover className="p-4 sm:p-5">
              <SectionHeading
                icon={Palette}
                eyebrow="Appearance"
                title="Theme & signal colour"
                subtitle="Dark mode is the default. Every theme also re-colours the 3D background."
              />

              <div className="mt-4 border-t border-border/45 pt-4">
                <p className="hud-label mb-2.5">Interface mode</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {(
                    [
                      { id: "dark", label: "Midnight", hint: "Deep space glass, neon edge light", icon: Lock },
                      { id: "light", label: "Daylight", hint: "Frosted white glass, crisp ink", icon: Globe },
                    ] as const
                  ).map((mode) => {
                    const active = mounted ? theme === mode.id : mode.id === "dark";
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setTheme(mode.id)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-2xl border p-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                          active
                            ? "border-primary/50 bg-primary/[0.07] shadow-glow-sm"
                            : "border-border/65 bg-foreground/[0.025] hover:border-border hover:bg-foreground/[0.045]",
                        )}
                      >
                        <span
                          className={cn(
                            "block h-16 rounded-xl border p-2.5",
                            mode.id === "dark"
                              ? "border-white/10 bg-[#070914]"
                              : "border-slate-300/70 bg-[#eef2ff]",
                          )}
                          aria-hidden="true"
                        >
                          <span className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                "h-5 w-5 rounded-lg border",
                                mode.id === "dark"
                                  ? "border-cyan-300/50 bg-cyan-400/20"
                                  : "border-cyan-600/40 bg-cyan-600/15",
                              )}
                            />
                            <span
                              className={cn(
                                "h-2 w-14 rounded-full",
                                mode.id === "dark" ? "bg-cyan-300/80" : "bg-cyan-600/80",
                              )}
                            />
                          </span>
                          <span
                            className={cn(
                              "mt-2.5 block h-1.5 w-3/4 rounded-full",
                              mode.id === "dark" ? "bg-white/20" : "bg-slate-400/50",
                            )}
                          />
                          <span
                            className={cn(
                              "mt-1.5 block h-1.5 w-1/2 rounded-full",
                              mode.id === "dark" ? "bg-white/10" : "bg-slate-400/30",
                            )}
                          />
                        </span>
                        <span className="mt-3 flex items-start justify-between gap-2">
                          <span>
                            <span className="block text-xs font-semibold text-foreground">{mode.label}</span>
                            <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                              {mode.hint}
                            </span>
                          </span>
                          <span
                            className={cn(
                              "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                              active
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border text-transparent",
                            )}
                            aria-hidden="true"
                          >
                            <Check className="h-3 w-3" />
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="hud-label mb-2.5 mt-5">Signal colour</p>
                <div className="grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label="Accent colour">
                  {ACCENTS.map((option) => {
                    const active = accent === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setAccent(option.id)}
                        className={cn(
                          "relative rounded-2xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                          active
                            ? "border-primary/50 bg-primary/[0.07] shadow-glow-sm"
                            : "border-border/65 bg-foreground/[0.025] hover:border-border hover:bg-foreground/[0.045]",
                        )}
                      >
                        <span
                          className="block h-8 w-8 rounded-full border border-white/20 shadow-[0_0_18px_-2px_currentColor]"
                          style={{ backgroundColor: option.swatch, color: option.swatch }}
                          aria-hidden="true"
                        />
                        <span className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-foreground">{option.label}</span>
                          {active ? <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> : null}
                        </span>
                        <span className="mt-1 block text-[10px] leading-4 text-muted-foreground">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </GlassPanel>
          </Reveal>

          {/* Notifications */}
          <Reveal delay={0.1} y={18}>
            <GlassPanel hover className="p-4 sm:p-5">
              <SectionHeading
                icon={BellRing}
                eyebrow="Alerts"
                title="Notifications"
                subtitle="Pick the events you want to hear about and where they land"
              />

              <div className="mt-4 border-t border-border/45 pt-2">
                <p className="hud-label mb-1 pt-2">Events</p>
                <ul className="space-y-0.5">
                  {NOTIFICATION_RULES.map((rule) => (
                    <li
                      key={rule.id}
                      className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition-colors hover:bg-foreground/[0.03]"
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-foreground/[0.03] text-muted-foreground"
                        aria-hidden="true"
                      >
                        <rule.icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-foreground">{rule.label}</p>
                        <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">{rule.hint}</p>
                      </div>
                      <Toggle
                        checked={Boolean(rules[rule.id])}
                        onChange={(next) => setRules((previous) => ({ ...previous, [rule.id]: next }))}
                        label={`${rule.label} notifications`}
                      />
                    </li>
                  ))}
                </ul>

                <p className="hud-label mb-2 mt-5 border-t border-border/45 pt-4">Delivery channels</p>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {CHANNELS.map((channel) => {
                    const active = Boolean(channels[channel.id]);
                    return (
                      <div
                        key={channel.id}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors",
                          active ? "border-primary/35 bg-primary/[0.06]" : "border-border/65 bg-foreground/[0.025]",
                        )}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground">{channel.label}</p>
                          <p className="mt-0.5 truncate text-[10px] text-muted-foreground">{channel.hint}</p>
                        </div>
                        <Toggle
                          checked={active}
                          onChange={(next) => setChannels((previous) => ({ ...previous, [channel.id]: next }))}
                          label={`${channel.label} delivery channel`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/45 pt-4">
                <p className="text-[11px] leading-5 text-muted-foreground">
                  Quiet hours: 23:00–07:00 in your local timezone.
                </p>
                <button
                  type="button"
                  onClick={saveNotifications}
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-[0_0_26px_-8px_hsl(var(--primary))] transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save notification rules
                </button>
              </div>
            </GlassPanel>
          </Reveal>
        </div>

        {/* Right column */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-5 2xl:col-span-4">
          {/* API access */}
          <Reveal delay={0.08} y={18}>
            <GlassPanel hover className="p-4 sm:p-5">
              <SectionHeading
                icon={KeyRound}
                eyebrow="Developer access"
                title="API keys"
                subtitle="Programmatic access to this demo workspace"
                action={
                  <button
                    type="button"
                    onClick={createKey}
                    className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Create key
                  </button>
                }
              />
              <div className="mt-4 border-t border-border/45 pt-3">
                {keys.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/80 px-4 py-8 text-center">
                    <p className="text-xs font-semibold text-foreground">No API keys</p>
                    <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
                      Create a read-only key to connect a dashboard or analytics export.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {keys.map((key) => (
                      <li key={key.id} className="rounded-2xl border border-border/55 bg-foreground/[0.025] p-3">
                        <div className="flex items-start gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                            <KeyRound className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <p className="text-xs font-semibold text-foreground">{key.label}</p>
                              <Pill tone={key.scope === "Read / Write" ? "warning" : "info"}>{key.scope}</Pill>
                            </div>
                            <p className="mt-1.5 truncate font-mono text-[11px] text-muted-foreground" title="Secret is masked for security">
                              {maskSecret(key.secret)}
                            </p>
                            <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">
                              Created {key.created} · Used {key.lastUsed.toLowerCase()}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => void copyKey(key)}
                              aria-label={`Copy API key ${key.label}`}
                              title="Copy key"
                              className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9 sm:w-9"
                            >
                              <Copy className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => revokeKey(key)}
                              aria-label={`Revoke API key ${key.label}`}
                              title="Revoke key"
                              className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9 sm:w-9"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-3 text-[11px] leading-5 text-muted-foreground/80">
                  These keys are simulated. Copying places a demo secret on your clipboard; do not
                  reuse it anywhere real.
                </p>
              </div>
            </GlassPanel>
          </Reveal>

          {/* Security */}
          <Reveal delay={0.16} y={18}>
            <GlassPanel hover className="p-4 sm:p-5">
              <SectionHeading
                icon={ShieldCheck}
                eyebrow="Account safety"
                title="Security"
                subtitle="Two-factor status, password and active sessions"
              />

              <div className="mt-4 space-y-3 border-t border-border/45 pt-4">
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/55 bg-foreground/[0.025] p-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-success/25 bg-success/10 text-success">
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground">Two-factor authentication</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">Authenticator app · enrolled Mar 2024</p>
                    </div>
                  </div>
                  <Pill tone="success">Enabled</Pill>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/55 bg-foreground/[0.025] p-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-foreground/[0.03] text-muted-foreground">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground">Password</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">Last changed 74 days ago</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      toast({
                        title: "Password reset link sent",
                        description: `A demo reset link was sent to ${email || CURRENT_USER.email}.`,
                        variant: "success",
                      })
                    }
                    className="inline-flex h-10 items-center rounded-xl border border-border/75 bg-foreground/[0.03] px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    Send reset link
                  </button>
                </div>

                <div className="rounded-2xl border border-border/55 bg-foreground/[0.025] p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground">Active sessions</p>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {sessions.length} device{sessions.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  {sessions.length === 0 ? (
                    <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                      No other active sessions are registered.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-border/45">
                      {sessions.map((session) => (
                        <li key={session.id} className="flex items-center gap-2.5 py-2.5 first:pt-1 last:pb-0">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-background/40 text-muted-foreground">
                            <session.icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-foreground">
                              {session.device}
                              {session.current ? (
                                <span className="ml-1.5 rounded-full border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-primary">
                                  This device
                                </span>
                              ) : null}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-muted-foreground">
                              {session.detail} · {session.time}
                            </p>
                          </div>
                          {!session.current ? (
                            <button
                              type="button"
                              onClick={() => signOutSession(session.id)}
                              className="inline-flex h-10 shrink-0 items-center rounded-lg px-2.5 text-[11px] font-semibold text-danger transition-colors hover:bg-danger/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/50"
                            >
                              Sign out
                            </button>
                          ) : (
                            <Clock className="h-4 w-4 shrink-0 text-success" aria-label="Active now" />
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </GlassPanel>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
