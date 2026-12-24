import type { Metadata } from "next";
import { AssetDetailView } from "@/components/markets/AssetDetailView";
import { getAssetPreview } from "@/lib/mock-data";
import { formatPrice } from "@/lib/utils";

interface AssetPageProps {
  params: Promise<{ symbol: string }>;
}

function normalizeSymbol(raw: string) {
  return decodeURIComponent(raw).toUpperCase();
}

export async function generateMetadata({ params }: AssetPageProps): Promise<Metadata> {
  const { symbol: raw } = await params;
  const symbol = normalizeSymbol(raw);
  if (!/^[A-Z0-9]{2,10}$/.test(symbol)) {
    return { title: "Instrument not found" };
  }
  const asset = getAssetPreview(symbol);
  const direction = asset.change24h >= 0 ? "up" : "down";
  return {
    title: `${asset.symbol} (${asset.name}) — Price, Chart & Order Book`,
    description: `${asset.name} (${asset.symbol}) is ${direction} ${Math.abs(asset.change24h).toFixed(2)}% over 24 hours at ${formatPrice(asset.price)} on the NEXUS demo feed. View the chart, order book and recent trades.`,
  };
}

export default async function AssetDetailPage({ params }: AssetPageProps) {
  const { symbol: raw } = await params;
  return <AssetDetailView symbol={normalizeSymbol(raw)} />;
}
