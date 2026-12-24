"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  Info,
  XCircle,
} from "lucide-react";
import { useUI } from "@/components/providers";
import { useClickOutside } from "@/hooks/use-click-outside";
import { fetchOverview } from "@/lib/api/dashboard";
import type { NotificationItem, Tone } from "@/lib/types";
import { cn, TONE_BG_SOFT } from "@/lib/utils";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { PanelSkeleton } from "@/components/ui/Skeletons";

const TONE_ICONS: Record<Tone, typeof Info> = {
  primary: BellRing,
  secondary: BellRing,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: XCircle,
  info: Info,
  neutral: Bell,
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[] | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { unreadCount, setUnreadCount, toast } = useUI();
  const { data } = useQuery({
    queryKey: ["overview"],
    queryFn: fetchOverview,
    staleTime: 5 * 60_000,
  });

  useClickOutside(wrapperRef, () => setOpen(false), open);

  useEffect(() => {
    if (!data) return;
    setNotifications(data.notifications);
    setUnreadCount(data.notifications.filter((item) => !item.read).length);
    // Sync only when a fresh payload arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const markAllRead = () => {
    setNotifications((previous) => previous?.map((item) => ({ ...item, read: true })) ?? previous);
    setUnreadCount(0);
    toast({ title: "All notifications marked as read", variant: "success" });
  };

  const markRead = (id: string) => {
    setNotifications((previous) => {
      if (!previous) return previous;
      const next = previous.map((item) => (item.id === id ? { ...item, read: true } : item));
      setUnreadCount(next.filter((item) => !item.read).length);
      return next;
    });
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={cn(
          "relative flex h-11 w-11 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-10 sm:w-10",
          open
            ? "bg-primary/12 text-primary"
            : "text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground",
        )}
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full border border-background bg-secondary px-1 font-mono text-[9px] font-bold leading-none text-secondary-foreground shadow-[0_0_10px_hsl(var(--secondary)/0.6)]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            key="notifications-panel"
            role="dialog"
            aria-label="Notifications"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="glass-raised fixed left-3 right-3 top-[76px] z-[85] origin-top-right overflow-hidden rounded-2xl sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[380px]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border/60 px-4 py-3.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-foreground">Notifications</p>
                {unreadCount > 0 ? (
                  <span className="rounded-full border border-secondary/35 bg-secondary/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-secondary">
                    {unreadCount} new
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={markAllRead}
                disabled={unreadCount === 0}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Mark all read
              </button>
            </div>

            <div className="max-h-[56vh] overflow-y-auto sm:max-h-[400px]">
              {notifications === null ? (
                <div className="p-4">
                  <PanelSkeleton lines={3} />
                </div>
              ) : notifications.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                  You are all caught up.
                </div>
              ) : (
                <ul className="divide-y divide-border/50">
                  {notifications.map((item) => {
                    const Icon = TONE_ICONS[item.tone];
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => markRead(item.id)}
                          className={cn(
                            "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-foreground/[0.04] focus-visible:outline-none focus-visible:bg-foreground/[0.06]",
                            !item.read && "bg-primary/[0.035]",
                          )}
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border",
                              TONE_BG_SOFT[item.tone],
                            )}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-start justify-between gap-2">
                              <span
                                className={cn(
                                  "text-[13px] leading-5",
                                  item.read ? "font-medium text-muted-foreground" : "font-semibold text-foreground",
                                )}
                              >
                                {item.title}
                              </span>
                              {!item.read ? (
                                <span
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-secondary shadow-[0_0_8px_hsl(var(--secondary))]"
                                  aria-label="Unread"
                                />
                              ) : null}
                            </span>
                            <span className="mt-1 block text-xs leading-5 text-muted-foreground">{item.body}</span>
                            <RelativeTime
                              timestamp={item.timestamp}
                              className="mt-1.5 block font-mono text-[10px] uppercase tracking-wider text-muted-foreground/75"
                            />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <Link
              href="/activity"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-t border-border/60 px-4 py-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:bg-primary/[0.08]"
            >
              View all activity
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
