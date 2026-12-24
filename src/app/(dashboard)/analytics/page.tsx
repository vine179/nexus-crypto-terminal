import type { Metadata } from "next";
import { AnalyticsPageView } from "@/components/analytics/AnalyticsPage";

export const metadata: Metadata = {
  title: "Analytics — Performance, Attribution & Risk",
  description:
    "Understand strategy attribution, monthly returns, intraday P&L and risk ratios for the NEXUS demo portfolio.",
};

export default function AnalyticsPage() {
  return <AnalyticsPageView />;
}
