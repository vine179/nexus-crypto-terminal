import type { Metadata } from "next";
import { PortfolioPageView } from "@/components/portfolio/PortfolioPage";

export const metadata: Metadata = {
  title: "Portfolio — Holdings, Allocation & P&L",
  description:
    "Review your crypto holdings, cost basis, unrealized profit and loss, sector exposure and allocation in one glass control panel.",
};

export default function PortfolioPage() {
  return <PortfolioPageView />;
}
