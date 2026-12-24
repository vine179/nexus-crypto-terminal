import type { Metadata } from "next";
import { ActivityPageView } from "@/components/activity/ActivityPage";

export const metadata: Metadata = {
  title: "Activity — Alerts, Fills & Audit Trail",
  description:
    "Review every trade, order, transfer, alert and system event in the NEXUS demo terminal, with filters, a signal digest and alert routing.",
};

export default function ActivityPage() {
  return <ActivityPageView />;
}
