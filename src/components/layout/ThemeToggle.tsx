"use client";

import { useRef, useState } from "react";
import { useTheme } from "next-themes";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Moon, Palette, Sun } from "lucide-react";
import { ACCENTS, useUI } from "@/components/providers";
import { useClickOutside } from "@/hooks/use-click-outside";
import { useHasMounted } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const { accent, setAccent } = useUI();
  const mounted = useHasMounted();

  useClickOutside(wrapperRef, () => setOpen(false), open);

  const isLight = mounted && theme === "light";
  const activeAccent = ACCENTS.find((item) => item.id === accent) ?? ACCENTS[0];

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label="Appearance settings"
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-10 sm:w-10",
          open
            ? "bg-primary/12 text-primary"
            : "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
        )}
      >
        {isLight ? (
          <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
        )}
        <span
          className="absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rounded-full ring-2 ring-background"
          style={{ backgroundColor: activeAccent.swatch }}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="theme-panel"
            role="dialog"
            aria-label="Appearance"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="glass-raised fixed left-3 right-3 top-[76px] z-[85] origin-top-right overflow-hidden rounded-2xl p-4 sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[302px]"
          >
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-primary" aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">Appearance</p>
            </div>

            <div className="mt-4">
              <p className="hud-label mb-2">Mode</p>
              <div className="glass-inset grid grid-cols-2 gap-1 rounded-xl p-1">
                {(
                  [
                    { id: "dark", label: "Midnight", icon: Moon },
                    { id: "light", label: "Daylight", icon: Sun },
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
                        "inline-flex h-11 items-center justify-center gap-2 rounded-lg text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-10",
                        active
                          ? "bg-primary/15 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.35)]"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <mode.icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4">
              <p className="hud-label mb-2">Signal colour</p>
              <div className="space-y-1.5" role="radiogroup" aria-label="Accent colour">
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
                        "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                        active
                          ? "border-primary/45 bg-primary/[0.08]"
                          : "border-border/60 bg-foreground/[0.02] hover:border-border hover:bg-foreground/[0.045]",
                      )}
                    >
                      <span
                        className="h-6 w-6 shrink-0 rounded-full border border-white/20 shadow-[0_0_14px_-2px_currentColor]"
                        style={{ backgroundColor: option.swatch, color: option.swatch }}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-foreground">{option.label}</span>
                        <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
                          {option.description}
                        </span>
                      </span>
                      {active ? <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> : null}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-3.5 border-t border-border/60 pt-3 text-[11px] leading-5 text-muted-foreground">
              The 3D background follows the active signal colour in real time.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
