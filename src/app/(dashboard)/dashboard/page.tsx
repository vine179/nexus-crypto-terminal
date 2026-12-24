import type { Metadata } from "next";
import { OverviewPage } from "@/components/dashboard/OverviewPage";

export const metadata: Metadata = {
  title: "Overview — Crypto Trading Command Center",
  description:
    "Track your crypto portfolio, scan markets, read signals and act from a single futuristic control room.",
};

export default function DashboardHomePage() {
  return <OverviewPage />;
}
