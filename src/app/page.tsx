import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  title: "Free Crypto Trading Terminal — Paper Trade, Scan & Track Risk",
  description:
    "Open a free NEXUS demo account. Scan 10,000+ markets, read pro charts, paper trade with market, limit and stop orders, and track risk — no card required.",
  keywords: [
    "free crypto trading",
    "paper trading",
    "crypto dashboard",
    "market scanner",
    "portfolio analytics",
  ],
  openGraph: {
    title: "NEXUS — Trade the future. Start free.",
    description:
      "A glass crypto command center with 10,000+ markets, paper trading, risk analytics and smart alerts. Free forever, no card required.",
    type: "website",
  },
};

export default function LandingRoute() {
  return <LandingPage />;
}
