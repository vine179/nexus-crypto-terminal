"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Global UI state: sidebar, navigation drawer, accent theme, unread count, toasts
// ---------------------------------------------------------------------------
export type Accent = "cyan" | "magenta" | "lime";

export const ACCENTS: { id: Accent; label: string; swatch: string; description: string }[] = [
  { id: "cyan", label: "Ion Cyan", swatch: "#00F0FF", description: "Electric cyan with magenta edge light" },
  { id: "magenta", label: "Plasma Magenta", swatch: "#FF3CE6", description: "Hot magenta with cyan telemetry" },
  { id: "lime", label: "Laser Lime", swatch: "#00FF88", description: "Laser green with aqua highlights" },
];

export type ToastVariant = "success" | "info" | "warning" | "error";

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastItem extends Required<Omit<ToastInput, "duration">> {
  id: number;
}

interface UIContextValue {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  navOpen: boolean;
  setNavOpen: (open: boolean) => void;
  accent: Accent;
  setAccent: (accent: Accent) => void;
  unreadCount: number;
  setUnreadCount: (count: number) => void;
  toast: (input: ToastInput) => void;
}

const UIContext = createContext<UIContextValue | null>(null);

export function useUI() {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI must be used inside <AppProviders>");
  return context;
}

const TOAST_ICONS: Record<ToastVariant, typeof Info> = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
};

const TOAST_STYLES: Record<ToastVariant, string> = {
  success: "text-success border-success/30 bg-success/10",
  info: "text-info border-info/30 bg-info/10",
  warning: "text-warning border-warning/30 bg-warning/10",
  error: "text-danger border-danger/30 bg-danger/10",
};

function Toaster({
  toasts,
  dismiss,
}: {
  toasts: ToastItem[];
  dismiss: (id: number) => void;
}) {
  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-24 z-[130] flex flex-col items-stretch gap-2.5 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[380px]"
      aria-live="polite"
      aria-atomic="false"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => {
          const Icon = TOAST_ICONS[item.variant];
          return (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              role="status"
              className="glass-raised pointer-events-auto flex items-start gap-3 rounded-2xl p-3.5 pr-3 shadow-2xl"
            >
              <span
                className={cn(
                  "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                  TOAST_STYLES[item.variant],
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-5 text-foreground">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">{item.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

function UIProvider({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [accent, setAccentState] = useState<Accent>("cyan");
  const [unreadCount, setUnreadCount] = useState(3);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    try {
      if (window.localStorage.getItem("nexus-sidebar") === "collapsed") {
        setSidebarCollapsedState(true);
      }
      const storedAccent = window.localStorage.getItem("nexus-accent");
      if (storedAccent === "cyan" || storedAccent === "magenta" || storedAccent === "lime") {
        setAccentState(storedAccent);
        document.documentElement.dataset.accent = storedAccent;
      } else {
        document.documentElement.dataset.accent = "cyan";
      }
    } catch {
      // localStorage can be unavailable in private mode — defaults are fine.
    }
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
    try {
      window.localStorage.setItem("nexus-sidebar", collapsed ? "collapsed" : "expanded");
    } catch {
      // ignore
    }
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsedState((previous) => {
      const next = !previous;
      try {
        window.localStorage.setItem("nexus-sidebar", next ? "collapsed" : "expanded");
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const setAccent = useCallback((next: Accent) => {
    setAccentState(next);
    document.documentElement.dataset.accent = next;
    try {
      window.localStorage.setItem("nexus-accent", next);
    } catch {
      // ignore
    }
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      toastId.current += 1;
      const id = toastId.current;
      const item: ToastItem = {
        id,
        title: input.title,
        description: input.description ?? "",
        variant: input.variant ?? "info",
      };
      setToasts((previous) => [...previous.slice(-3), item]);
      const timer = window.setTimeout(() => dismiss(id), input.duration ?? 4400);
      timers.current.push(timer);
    },
    [dismiss],
  );

  const value = useMemo<UIContextValue>(
    () => ({
      sidebarCollapsed,
      toggleSidebar,
      setSidebarCollapsed,
      navOpen,
      setNavOpen,
      accent,
      setAccent,
      unreadCount,
      setUnreadCount,
      toast,
    }),
    [
      sidebarCollapsed,
      toggleSidebar,
      setSidebarCollapsed,
      navOpen,
      accent,
      setAccent,
      unreadCount,
      toast,
    ],
  );

  return (
    <UIContext.Provider value={value}>
      {children}
      <Toaster toasts={toasts} dismiss={dismiss} />
    </UIContext.Provider>
  );
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      themes={["dark", "light"]}
      disableTransitionOnChange
    >
      <QueryClientProvider client={queryClient}>
        <UIProvider>{children}</UIProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
