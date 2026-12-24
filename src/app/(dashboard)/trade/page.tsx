import type { Metadata } from "next";
import { TradePageView } from "@/components/trade/TradePage";

export const metadata: Metadata = {
  title: "Trade — Order Ticket, Chart & Order Book",
  description:
    "Execute simulated crypto orders with a live-style price chart, depth ladder, risk-aware order ticket and session order log.",
};

interface TradePageProps {
  searchParams: Promise<{ symbol?: string | string[] }>;
}

export default async function TradePage({ searchParams }: TradePageProps) {
  const params = await searchParams;
  const raw = Array.isArray(params.symbol) ? params.symbol[0] : params.symbol;
  const initialSymbol = raw && /^[A-Za-z0-9]{2,10}$/.test(raw) ? raw.toUpperCase() : "BTC";
  return <TradePageView initialSymbol={initialSymbol} />;
}
