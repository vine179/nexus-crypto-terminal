import {
  buildActivityEvents,
  buildAnalytics,
  buildAssetDetail,
  buildMarketsOverview,
  buildOrders,
  buildOverviewData,
  buildPortfolio,
  generatePortfolioSeries,
  getAllInstruments,
} from "@/lib/mock-data";
import type {
  ActivityEvent,
  AnalyticsData,
  AssetCategory,
  AssetDetail,
  AssetStatus,
  ChartDataPoint,
  MarketQuery,
  MarketRow,
  MarketRowsResult,
  MarketsOverview,
  Order,
  OverviewData,
  PortfolioData,
  TimeRange,
} from "@/lib/types";
import { hashString, mulberry32 } from "@/lib/utils";

/**
 * Mock API layer. Every function is async and returns a detached copy so the
 * UI behaves exactly as it would against a remote service. Swap these bodies
 * for fetch() calls when a backend is available.
 */

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchOverview(): Promise<OverviewData> {
  await wait(380);
  return buildOverviewData();
}

export async function fetchPortfolioSeries(range: TimeRange): Promise<ChartDataPoint[]> {
  await wait(460);
  return generatePortfolioSeries(range);
}

// ---------------------------------------------------------------------------
// In-memory CRUD overlay for the demo "database". Mutations live for the
// browser session and are applied before filtering, sorting and pagination —
// so the table always reads as a real server-side dataset.
// ---------------------------------------------------------------------------
const customRows: MarketRow[] = [];
const rowOverrides = new Map<string, Partial<MarketRow>>();
const removedIds = new Set<string>();
const CUSTOM_COLORS = ["#00E5FF", "#FF4FE0", "#FFB547", "#7CFF6B", "#9B8CFF", "#4D8DFF"];

function priceDecimals(value: number) {
  if (value >= 1000) return 2;
  if (value >= 1) return 4;
  if (value >= 0.01) return 5;
  return 7;
}

function buildLiveRows(): MarketRow[] {
  const merged: MarketRow[] = [];
  for (const row of [...getAllInstruments(), ...customRows]) {
    if (removedIds.has(row.id)) continue;
    const override = rowOverrides.get(row.id);
    merged.push(override ? { ...row, ...override } : row);
  }
  return merged;
}

export interface CreateMarketRowInput {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  category: AssetCategory;
  status: AssetStatus;
  note?: string;
}

export type UpdateMarketRowInput = Partial<Pick<MarketRow, "status" | "note" | "name">>;

export async function fetchMarketRows(query: MarketQuery): Promise<MarketRowsResult> {
  await wait(340);
  const hidden = new Set(query.hiddenIds ?? []);
  const search = (query.search ?? "").trim().toLowerCase();
  const status = query.status ?? "all";
  const category = query.category ?? "all";
  const sortBy = query.sortBy ?? "rank";
  const sortDir = query.sortDir ?? "asc";

  const all = buildLiveRows().filter((row) => !hidden.has(row.id));
  const filtered = all.filter((row) => {
    if (query.favoritesOnly && !row.favorite) return false;
    if (status !== "all" && row.status !== status) return false;
    if (category !== "all" && row.category !== category) return false;
    if (search) {
      return (
        row.symbol.toLowerCase().includes(search) ||
        row.name.toLowerCase().includes(search) ||
        row.category.toLowerCase().includes(search)
      );
    }
    return true;
  });

  const direction = sortDir === "desc" ? -1 : 1;
  const sorted = [...filtered].sort((a, b) => {
    const aValue = a[sortBy as keyof MarketRow];
    const bValue = b[sortBy as keyof MarketRow];
    if (typeof aValue === "number" && typeof bValue === "number") {
      return (aValue - bValue) * direction;
    }
    return String(aValue ?? "").localeCompare(String(bValue ?? "")) * direction;
  });

  const pageSize = Math.max(1, query.pageSize);
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(Math.max(1, query.page), pageCount);
  const start = (page - 1) * pageSize;
  const rows = sorted.slice(start, start + pageSize).map((row) => ({ ...row }));

  return {
    rows,
    total: all.length,
    page,
    pageSize,
    pageCount,
    filteredTotal: sorted.length,
  };
}

export async function createMarketRow(input: CreateMarketRowInput): Promise<MarketRow> {
  await wait(440);
  const symbol = input.symbol.trim().toUpperCase();
  const exists = [...getAllInstruments(), ...customRows].some(
    (row) => row.symbol.toUpperCase() === symbol && !removedIds.has(row.id),
  );
  if (exists) {
    throw new Error(`An instrument with ticker ${symbol} already exists.`);
  }
  const seed = hashString(`${symbol}-${Date.now()}`);
  const rand = mulberry32(seed);
  const price = Number(input.price.toFixed(priceDecimals(input.price)));
  const decimals = priceDecimals(price);
  const absChange = Math.abs(input.change24h) / 100;
  const high24h = Number((price * (1 + absChange + 0.012 + rand() * 0.02)).toFixed(decimals));
  const low24h = Number((price * (1 - absChange - 0.012 - rand() * 0.02)).toFixed(decimals));
  const supply = 100_000_000 + rand() * 400_000_000;
  const sparkline = Array.from({ length: 16 }, (_, index) => {
    const t = index / 15;
    const noise = (rand() - 0.5) * (Math.abs(input.change24h) / 100 + 0.02) * 0.5;
    const value = price * (1 - (input.change24h / 100) * (1 - t)) * (1 + noise);
    return Number(value.toFixed(decimals));
  });
  sparkline[sparkline.length - 1] = price;

  const row: MarketRow = {
    id: `custom-${Date.now()}-${customRows.length}`,
    symbol,
    name: input.name.trim(),
    price,
    change24h: Number(input.change24h.toFixed(2)),
    change7d: Number((input.change24h * 1.6).toFixed(2)),
    marketCap: Number((price * supply).toFixed(2)),
    volume24h: Number((price * supply * (0.04 + rand() * 0.08)).toFixed(2)),
    circulatingSupply: supply,
    high24h,
    low24h,
    sparkline,
    color: CUSTOM_COLORS[seed % CUSTOM_COLORS.length],
    category: input.category,
    status: input.status,
    rank: 17 + customRows.length,
    description: `${input.name.trim()} (${symbol}) is a custom ${input.category} instrument added to this NEXUS demo session.`,
    updatedAt: Date.now(),
    favorite: true,
    note: input.note?.trim() ? input.note.trim() : undefined,
  };
  customRows.push(row);
  return { ...row };
}

export async function updateMarketRow(id: string, patch: UpdateMarketRowInput): Promise<MarketRow> {
  await wait(360);
  const base = [...customRows, ...getAllInstruments()].find((row) => row.id === id);
  if (!base || removedIds.has(id)) {
    throw new Error("This instrument no longer exists.");
  }
  const merged: MarketRow = { ...base, ...(rowOverrides.get(id) ?? {}), ...patch };
  const customIndex = customRows.findIndex((row) => row.id === id);
  if (customIndex >= 0) {
    customRows[customIndex] = merged;
  } else {
    rowOverrides.set(id, { ...(rowOverrides.get(id) ?? {}), ...patch });
  }
  return { ...merged };
}

export async function deleteMarketRows(ids: string[]): Promise<{ deleted: number; ids: string[] }> {
  await wait(460);
  const known = new Set([...getAllInstruments(), ...customRows].map((row) => row.id));
  const deleted = ids.filter((id) => known.has(id) && !removedIds.has(id));
  deleted.forEach((id) => removedIds.add(id));
  return { deleted: deleted.length, ids: deleted };
}

export async function fetchAssetDetail(symbol: string, range: TimeRange): Promise<AssetDetail> {
  await wait(420);
  return buildAssetDetail(symbol, range);
}

export async function fetchMarketsOverview(): Promise<MarketsOverview> {
  await wait(420);
  return buildMarketsOverview();
}

export async function fetchAnalytics(): Promise<AnalyticsData> {
  await wait(460);
  return buildAnalytics();
}

export async function fetchPortfolio(): Promise<PortfolioData> {
  await wait(420);
  return buildPortfolio();
}

export async function fetchOrders(): Promise<Order[]> {
  await wait(260);
  return buildOrders();
}

export async function fetchActivityFeed(): Promise<ActivityEvent[]> {
  await wait(320);
  return buildActivityEvents();
}
