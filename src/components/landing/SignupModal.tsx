"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

interface SignupModalProps {
  open: boolean;
  onClose: () => void;
}

const FIELD_CLASS =
  "glass-inset h-12 w-full rounded-xl text-sm text-foreground placeholder:text-muted-foreground/55 transition-shadow focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/25";

const PERKS = [
  "Free demo funds, ready now",
  "All 10,000+ markets unlocked",
  "No card, no subscription",
];

/** Simulated sign-up dialog for the landing page. Creates a local demo session only. */
export function SignupModal({ open, onClose }: SignupModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();

  useEffect(() => {
    if (open) {
      setStatus("idle");
      setError(null);
      setShowPassword(false);
    }
  }, [open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting") return;
    setError(null);

    if (name.trim().length < 2) {
      setError("Enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }

    setStatus("submitting");
    await new Promise((resolve) => setTimeout(resolve, 900));
    setStatus("success");
  };

  const firstName = name.trim().split(/\s+/)[0] || "Trader";
  const isSuccess = status === "success";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isSuccess ? "Welcome to NEXUS" : "Create your free account"}
      description={
        isSuccess
          ? undefined
          : "Open a free demo desk with simulated funds. No card required."
      }
      size="md"
    >
      {isSuccess ? (
        <div className="text-center">
          <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-success/35 bg-success/10 text-success">
            <span
              className="absolute inset-0 animate-ping rounded-full bg-success/15"
              aria-hidden="true"
            />
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </span>
          <h3 className="mt-5 text-xl font-bold tracking-tight text-foreground">
            You&apos;re in, {firstName}.
          </h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
            Your free demo workspace is ready. Explore every market, place paper trades and track
            your risk in one place.
          </p>
          <ul className="mx-auto mt-5 grid max-w-sm gap-2 text-left">
            {PERKS.map((perk) => (
              <li key={perk} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-success/30 bg-success/10 text-success">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                {perk}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href="/dashboard"
              onClick={onClose}
              className="landing-cta inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              Open the terminal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-12 items-center justify-center rounded-xl border border-border/80 bg-foreground/[0.04] px-5 text-sm font-medium text-foreground transition-colors hover:bg-foreground/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              Back to page
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-4">
            <div>
              <label htmlFor={nameId} className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Full name
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id={nameId}
                  data-autofocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Avery Chen"
                  autoComplete="name"
                  aria-invalid={error?.toLowerCase().includes("name") || undefined}
                  className={cn(FIELD_CLASS, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label htmlFor={emailId} className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id={emailId}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={error?.toLowerCase().includes("email") || undefined}
                  className={cn(FIELD_CLASS, "pl-10")}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={passwordId}
                className="mb-1.5 block text-xs font-medium text-muted-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  id={passwordId}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  aria-invalid={error?.toLowerCase().includes("password") || undefined}
                  className={cn(FIELD_CLASS, "pl-10 pr-12")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-xs leading-5 text-danger"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={status === "submitting"}
            className="landing-cta mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-wait disabled:opacity-70"
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Creating your terminal…
              </>
            ) : (
              <>
                Create free account
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              Simulated funds only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              No credit card
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              Free forever
            </span>
          </div>
          <p className="mt-4 border-t border-border/50 pt-3 text-center text-[11px] leading-5 text-muted-foreground/80">
            This is a product demo. Sign-up creates a local demo session only and sends no data.
          </p>
        </form>
      )}
    </Modal>
  );
}
