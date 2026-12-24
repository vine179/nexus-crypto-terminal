import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";

/** Persistent terminal shell for all dashboard routes. */
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
