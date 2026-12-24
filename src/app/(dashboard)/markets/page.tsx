import type { Metadata } from "next";
import { MarketsPageView } from "@/components/markets/MarketsPage";

export const metadata: Metadata = {
  title: "Markets — Scan 10,000 Instruments",
  description:
    "Scan crypto markets: top gainers, top losers, sector capital flows, market dominance and a server-paginated table of 10,000 instruments.",
};

export default function MarketsPage() {
  return <MarketsPageView />;
}
