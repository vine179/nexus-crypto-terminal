"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Globe, KeyRound, LogOut, Settings, User } from "lucide-react";
import { useUI } from "@/components/providers";
import { useClickOutside } from "@/hooks/use-click-outside";
import { CURRENT_USER } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const MENU_LINKS = [
  { href: "/settings", label: "Profile settings", icon: User, hint: "Account & region" },
  { href: "/settings", label: "Trading preferences", icon: Settings, hint: "Orders & risk" },
  { href: "/settings", label: "API keys", icon: KeyRound, hint: "3 active keys" },
  { href: "/", label: "Landing page", icon: Globe, hint: "Public site & sign-up" },
];

export function UserDropdown() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { toast } = useUI();
  useClickOutside(wrapperRef, () => setOpen(false), open);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Open user menu"
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          "flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl pl-1 pr-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-10 sm:min-w-0 sm:justify-start sm:pr-2",
          open ? "bg-foreground/[0.06]" : "hover:bg-foreground/[0.05]",
        )}
      >
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-[10px] font-bold text-white shadow-glow-sm sm:h-8 sm:w-8",
            CURRENT_USER.avatarGradient,
          )}
          aria-hidden="true"
        >
          {CURRENT_USER.initials}
        </span>
        <ChevronDown
          className={cn(
            "hidden h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 sm:block",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="user-menu"
            role="menu"
            aria-label="User menu"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="glass-raised absolute right-0 top-[calc(100%+10px)] z-[85] w-[270px] origin-top-right overflow-hidden rounded-2xl"
          >
            <div className="flex items-center gap-3 border-b border-border/60 p-4">
              <span
                className={cn(
                  "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-xs font-bold text-white shadow-glow-sm",
                  CURRENT_USER.avatarGradient,
                )}
                aria-hidden="true"
              >
                {CURRENT_USER.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">{CURRENT_USER.name}</p>
                <p className="truncate text-xs text-muted-foreground">{CURRENT_USER.email}</p>
              </div>
              <span className="shrink-0 rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-primary">
                Pro
              </span>
            </div>

            <div className="p-1.5">
              {MENU_LINKS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-foreground/[0.055] focus-visible:outline-none focus-visible:bg-foreground/[0.06]"
                >
                  <item.icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-medium text-foreground">{item.label}</span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">{item.hint}</span>
                  </span>
                </Link>
              ))}
            </div>

            <div className="border-t border-border/60 p-1.5">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  toast({
                    title: "Demo session only",
                    description: "Sign-out is disabled in this demo. No account data was changed.",
                    variant: "info",
                  });
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:bg-danger/10"
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
