import type {
  ActivityEvent,
  AllocationSlice,
  AnalyticsData,
  Asset,
  AssetCategory,
  AssetDetail,
  AssetStatus,
  CalendarEvent,
  ChartDataPoint,
  Holding,
  LeaderboardRow,
  MarketRow,
  MarketsOverview,
  Metric,
  MonthlyReturn,
  NotificationItem,
  Order,
  OrderBookLevel,
  OverviewData,
  PortfolioData,
  RecentTrade,
  SectorFlow,
  StrategyPerformance,
  SystemService,
  TaskItem,
  TimeRange,
  User,
} from "@/lib/types";
import {
  CHART_COLORS,
  clamp,
  formatCompactCurrency,
  formatCurrency,
  hashString,
  lerp,
  mulberry32,
  rangeToPoints,
} from "@/lib/utils";

export const TOTAL_PORTFOLIO_VALUE = 284_912.64;
export const TOTAL_INSTRUMENTS = 10_000;
export const CHART_PALETTE = CHART_COLORS;

export const CURRENT_USER: User = {
  id: "usr-001",
  name: "Avery Chen",
  email: "avery@nexus.trade",
  role: "Portfolio Manager",
  initials: "AC",
  avatarGradient: "from-cyan-400 via-sky-500 to-fuchsia-500",
  plan: "PRO TERMINAL",
  joinedAt: "2024-03-18",
};

// ---------------------------------------------------------------------------
// Base assets (the 16 tradable majors shown across the app)
// ---------------------------------------------------------------------------
interface BaseAssetDef {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  change7d: number;
  marketCap: number;
  volume24h: number;
  circulatingSupply: number;
  high24h: number;
  low24h: number;
  color: string;
  category: AssetCategory;
  status: AssetStatus;
  description: string;
  website: string;
  maxSupply: number | null;
}

const BASE_ASSET_DEFS: BaseAssetDef[] = [
  {
    symbol: "BTC",
    name: "Bitcoin",
    price: 94218.42,
    change24h: 2.84,
    change7d: 6.12,
    marketCap: 1_864_000_000_000,
    volume24h: 42_800_000_000,
    circulatingSupply: 19_780_000,
    high24h: 95_120,
    low24h: 91_040,
    color: "#F7931A",
    category: "Layer 1",
    status: "live",
    description:
      "Bitcoin is the first decentralized digital currency, secured by proof-of-work and settled on the largest Layer 1 network by market value.",
    website: "bitcoin.org",
    maxSupply: 21_000_000,
  },
  {
    symbol: "ETH",
    name: "Ethereum",
    price: 3412.18,
    change24h: -0.62,
    change7d: 2.41,
    marketCap: 411_200_000_000,
    volume24h: 18_600_000_000,
    circulatingSupply: 120_400_000,
    high24h: 3498.4,
    low24h: 3340.1,
    color: "#8C9EFF",
    category: "Layer 1",
    status: "live",
    description:
      "Ethereum is a programmable settlement layer for smart contracts, DeFi and tokenized applications, secured by proof-of-stake.",
    website: "ethereum.org",
    maxSupply: null,
  },
  {
    symbol: "XRP",
    name: "XRP",
    price: 2.31,
    change24h: -1.84,
    change7d: -3.22,
    marketCap: 132_400_000_000,
    volume24h: 4_900_000_000,
    circulatingSupply: 57_300_000_000,
    high24h: 2.39,
    low24h: 2.27,
    color: "#7DD3FC",
    category: "Layer 1",
    status: "live",
    description:
      "XRP is the native asset of the XRP Ledger, a low-cost settlement network built for fast cross-border value transfer.",
    website: "xrpl.org",
    maxSupply: 100_000_000_000,
  },
  {
    symbol: "BNB",
    name: "BNB",
    price: 642.11,
    change24h: 1.13,
    change7d: 3.86,
    marketCap: 93_600_000_000,
    volume24h: 2_100_000_000,
    circulatingSupply: 145_800_000,
    high24h: 651.7,
    low24h: 629.4,
    color: "#F3BA2F",
    category: "Layer 1",
    status: "live",
    description:
      "BNB powers the BNB Chain ecosystem, paying network fees and securing a broad set of DeFi and exchange applications.",
    website: "bnbchain.org",
    maxSupply: 200_000_000,
  },
  {
    symbol: "SOL",
    name: "Solana",
    price: 188.34,
    change24h: 4.91,
    change7d: 11.8,
    marketCap: 89_400_000_000,
    volume24h: 6_200_000_000,
    circulatingSupply: 472_600_000,
    high24h: 191.24,
    low24h: 176.42,
    color: "#14F195",
    category: "Layer 1",
    status: "live",
    description:
      "Solana is a high-throughput Layer 1 blockchain using parallel execution and low fees for trading, payments and consumer apps.",
    website: "solana.com",
    maxSupply: null,
  },
  {
    symbol: "DOGE",
    name: "Dogecoin",
    price: 0.2148,
    change24h: 5.32,
    change7d: 9.44,
    marketCap: 31_600_000_000,
    volume24h: 3_400_000_000,
    circulatingSupply: 147_000_000_000,
    high24h: 0.221,
    low24h: 0.201,
    color: "#C2A633",
    category: "Meme",
    status: "volatile",
    description:
      "Dogecoin is a community-driven cryptocurrency with fast confirmation times and deep spot liquidity on major venues.",
    website: "dogecoin.com",
    maxSupply: null,
  },
  {
    symbol: "ADA",
    name: "Cardano",
    price: 0.8924,
    change24h: 0.44,
    change7d: 1.24,
    marketCap: 31_200_000_000,
    volume24h: 1_200_000_000,
    circulatingSupply: 35_100_000_000,
    high24h: 0.913,
    low24h: 0.878,
    color: "#2A6AF5",
    category: "Layer 1",
    status: "live",
    description:
      "Cardano is a proof-of-stake blockchain focused on formal verification, governance and sustainable on-chain infrastructure.",
    website: "cardano.org",
    maxSupply: 45_000_000_000,
  },
  {
    symbol: "AVAX",
    name: "Avalanche",
    price: 38.72,
    change24h: 3.27,
    change7d: 7.04,
    marketCap: 15_800_000_000,
    volume24h: 840_000_000,
    circulatingSupply: 408_000_000,
    high24h: 39.52,
    low24h: 36.86,
    color: "#E84142",
    category: "Layer 1",
    status: "live",
    description:
      "Avalanche is a subnets-based smart contract platform designed for fast finality and application-specific chains.",
    website: "avax.network",
    maxSupply: 720_000_000,
  },
  {
    symbol: "LINK",
    name: "Chainlink",
    price: 22.46,
    change24h: -0.91,
    change7d: 1.92,
    marketCap: 14_200_000_000,
    volume24h: 980_000_000,
    circulatingSupply: 632_000_000,
    high24h: 23.04,
    low24h: 22.08,
    color: "#2A5ADA",
    category: "Infrastructure",
    status: "live",
    description:
      "Chainlink provides decentralized oracle networks and cross-chain messaging that connect smart contracts to real-world data.",
    website: "chain.link",
    maxSupply: 1_000_000_000,
  },
  {
    symbol: "DOT",
    name: "Polkadot",
    price: 7.12,
    change24h: 1.52,
    change7d: -0.64,
    marketCap: 10_200_000_000,
    volume24h: 420_000_000,
    circulatingSupply: 1_430_000_000,
    high24h: 7.28,
    low24h: 6.94,
    color: "#E6007A",
    category: "Layer 1",
    status: "live",
    description:
      "Polkadot connects specialized blockchains through shared security, enabling interoperability across its parachain ecosystem.",
    website: "polkadot.network",
    maxSupply: null,
  },
  {
    symbol: "SUI",
    name: "Sui",
    price: 3.42,
    change24h: 7.18,
    change7d: 14.62,
    marketCap: 9_600_000_000,
    volume24h: 1_400_000_000,
    circulatingSupply: 2_800_000_000,
    high24h: 3.51,
    low24h: 3.16,
    color: "#4DA2FF",
    category: "Layer 1",
    status: "new",
    description:
      "Sui is a parallelized Layer 1 built with the Move language, targeting high-speed consumer and gaming applications.",
    website: "sui.io",
    maxSupply: 10_000_000_000,
  },
  {
    symbol: "NEAR",
    name: "NEAR Protocol",
    price: 5.84,
    change24h: 2.06,
    change7d: 5.18,
    marketCap: 6_900_000_000,
    volume24h: 520_000_000,
    circulatingSupply: 1_190_000_000,
    high24h: 5.96,
    low24h: 5.62,
    color: "#00EC97",
    category: "AI",
    status: "live",
    description:
      "NEAR is a sharded, proof-of-stake network with a focus on usability, chain abstraction and AI-native applications.",
    website: "near.org",
    maxSupply: null,
  },
  {
    symbol: "APT",
    name: "Aptos",
    price: 9.76,
    change24h: -1.12,
    change7d: 0.86,
    marketCap: 5_800_000_000,
    volume24h: 310_000_000,
    circulatingSupply: 590_000_000,
    high24h: 9.98,
    low24h: 9.61,
    color: "#22D3EE",
    category: "Layer 1",
    status: "live",
    description:
      "Aptos is a Move-based Layer 1 focused on parallel execution, modular tooling and scalable on-chain finance.",
    website: "aptoslabs.com",
    maxSupply: null,
  },
  {
    symbol: "ARB",
    name: "Arbitrum",
    price: 0.9214,
    change24h: 5.12,
    change7d: 8.74,
    marketCap: 4_400_000_000,
    volume24h: 610_000_000,
    circulatingSupply: 4_800_000_000,
    high24h: 0.943,
    low24h: 0.871,
    color: "#28A0F0",
    category: "Layer 2",
    status: "live",
    description:
      "Arbitrum is an optimistic rollup that scales Ethereum with low fees and deep DeFi liquidity.",
    website: "arbitrum.io",
    maxSupply: 10_000_000_000,
  },
  {
    symbol: "OP",
    name: "Optimism",
    price: 1.84,
    change24h: 3.48,
    change7d: 4.92,
    marketCap: 3_100_000_000,
    volume24h: 280_000_000,
    circulatingSupply: 1_700_000_000,
    high24h: 1.88,
    low24h: 1.76,
    color: "#FF0420",
    category: "Layer 2",
    status: "live",
    description:
      "Optimism is an Ethereum Layer 2 scaling network and the home of the Superchain, built around public goods funding.",
    website: "optimism.io",
    maxSupply: 4_294_967_296,
  },
  {
    symbol: "INJ",
    name: "Injective",
    price: 24.18,
    change24h: -0.35,
    change7d: 6.28,
    marketCap: 2_400_000_000,
    volume24h: 210_000_000,
    circulatingSupply: 98_900_000,
    high24h: 24.92,
    low24h: 23.64,
    color: "#00A3FF",
    category: "DeFi",
    status: "live",
    description:
      "Injective is a finance-focused Layer 1 with an on-chain order book, derivatives modules and cross-chain interoperability.",
    website: "injective.com",
    maxSupply: null,
  },
];

const BASE_BY_SYMBOL = new Map(BASE_ASSET_DEFS.map((definition) => [definition.symbol, definition]));

function makeSparkline(endPrice: number, changePct: number, seed: number, points = 28) {
  const rand = mulberry32(seed);
  const startPrice = endPrice / (1 + changePct / 100);
  const values: number[] = [];
  let noise = 0;
  for (let i = 0; i < points; i += 1) {
    const t = i / (points - 1);
    noise = noise * 0.55 + (rand() - 0.5) * Math.abs(changePct || 2) * 0.018;
    const wave = Math.sin(t * Math.PI * 2.2) * Math.abs(changePct || 2) * 0.006;
    values.push(startPrice + (endPrice - startPrice) * t + endPrice * (noise + wave));
  }
  values[values.length - 1] = endPrice;
  return values.map((value) => Number(Math.max(value, endPrice * 0.05).toFixed(endPrice < 1 ? 6 : 2)));
}

function buildBaseAsset(def: BaseAssetDef, rank: number): Asset {
  const seed = hashString(def.symbol);
  return {
    symbol: def.symbol,
    name: def.name,
    price: def.price,
    change24h: def.change24h,
    change7d: def.change7d,
    marketCap: def.marketCap,
    volume24h: def.volume24h,
    circulatingSupply: def.circulatingSupply,
    high24h: def.high24h,
    low24h: def.low24h,
    sparkline: makeSparkline(def.price, def.change24h, seed),
    color: def.color,
    category: def.category,
    status: def.status,
    rank,
    description: def.description,
  };
}

export function getBaseAssets(): Asset[] {
  return BASE_ASSET_DEFS.map((def, index) => buildBaseAsset(def, index + 1));
}

/** Build a deterministic asset preview for any symbol (used by dynamic routes + metadata). */
export function getAssetPreview(symbolInput: string): Asset {
  const symbol = symbolInput.toUpperCase();
  const def = BASE_BY_SYMBOL.get(symbol);
  if (def) {
    const rank = BASE_ASSET_DEFS.findIndex((item) => item.symbol === symbol) + 1;
    return buildBaseAsset(def, rank);
  }
  const seed = hashString(symbol || "NEXUS");
  const rand = mulberry32(seed);
  const price = Number((0.08 + rand() * 420).toFixed(priceDecimalsFor(0.08 + rand() * 420)));
  const change24h = Number(((rand() - 0.44) * 18).toFixed(2));
  const change7d = Number((change24h + (rand() - 0.4) * 14).toFixed(2));
  const supply = 60_000_000 + rand() * 1_200_000_000;
  const categoryList: AssetCategory[] = ["Layer 1", "Layer 2", "DeFi", "AI", "Infrastructure", "RWA", "Gaming"];
  const category = categoryList[Math.floor(rand() * categoryList.length)];
  return {
    symbol: symbol || "NDX",
    name: `${nameForSymbol(symbol)} Protocol`,
    price,
    change24h,
    change7d,
    marketCap: price * supply,
    volume24h: price * supply * (0.02 + rand() * 0.18),
    circulatingSupply: supply,
    high24h: Number((price * (1 + Math.abs(change24h) / 100 + 0.012)).toFixed(priceDecimalsFor(price))),
    low24h: Number((price * (1 - Math.abs(change24h) / 100 - 0.012)).toFixed(priceDecimalsFor(price))),
    sparkline: makeSparkline(price, change24h, seed + 3, 24),
    color: CHART_PALETTE[Math.floor(rand() * CHART_PALETTE.length)],
    category,
    status: rand() > 0.86 ? "volatile" : rand() > 0.94 ? "new" : "live",
    rank: 100 + Math.floor(rand() * 900),
    description: `${symbol || "NDX"} is a simulated market instrument on the NEXUS demo feed, generated for this ${category} sector view.`,
  };
}

function priceDecimalsFor(price: number) {
  if (price >= 1000) return 2;
  if (price >= 1) return 4;
  if (price >= 0.01) return 5;
  return 7;
}

function nameForSymbol(symbol: string) {
  const prefixes = ["Aero", "Nova", "Helix", "Vertex", "Lumen", "Orbit", "Quanta", "Zephyr", "Flux", "Astra", "Kite", "Pulse"];
  const index = hashString(symbol || "x") % prefixes.length;
  return prefixes[index];
}

// ---------------------------------------------------------------------------
// 10,000 generated instruments — fetched page by page via the mock API
// ---------------------------------------------------------------------------
const NAME_PREFIXES = [
  "Aether", "Nova", "Helix", "Vertex", "Lumen", "Orbit", "Quanta", "Zephyr", "Flux", "Astra",
  "Kite", "Pulse", "Onyx", "Cinder", "Terra", "Volt", "Echo", "Prism", "Halo", "Drift",
  "Cobalt", "Ember", "Lyra", "Nimbus", "Sable", "Titan", "Vega", "Wren", "Xeno", "Yuki",
];
const NAME_SUFFIXES = [
  "Network", "Protocol", "Labs", "Chain", "Finance", "Index", "Vault", "Exchange", "Ledger", "Bridge",
  "Compute", "Grid", "Dynamics", "Collective", "Foundation", "Markets", "Liquidity", "Oracle", "Rollup", "DAO",
];
const TICKER_PREFIXES = "ABCDEFGHJKLMNPQRSTUVWXYZ".split("");
const CATEGORIES: AssetCategory[] = [
  "Layer 1", "Layer 2", "DeFi", "AI", "Meme", "Infrastructure", "RWA", "Gaming",
];

let allInstrumentsCache: MarketRow[] | null = null;

export function getAllInstruments(): MarketRow[] {
  if (allInstrumentsCache) return allInstrumentsCache;
  const now = Date.now();
  const rows: MarketRow[] = [];
  const baseAssets = getBaseAssets();

  baseAssets.forEach((asset, index) => {
    const def = BASE_ASSET_DEFS[index];
    rows.push({
      ...asset,
      id: `inst-${String(index).padStart(5, "0")}`,
      updatedAt: now - (4 + index * 3) * 1000,
      favorite: ["BTC", "ETH", "SOL"].includes(asset.symbol),
      note: asset.symbol === "BTC" ? "Core holding — accumulate below $90k." : undefined,
      description: def.description,
    });
  });

  for (let i = baseAssets.length; i < TOTAL_INSTRUMENTS; i += 1) {
    const rand = mulberry32(i * 7919 + 17);
    const prefix = TICKER_PREFIXES[i % TICKER_PREFIXES.length];
    const code = (i + 46656).toString(36).toUpperCase();
    const symbol = `${prefix}${code}`;
    const name = `${NAME_PREFIXES[(i * 3 + 1) % NAME_PREFIXES.length]} ${NAME_SUFFIXES[(i * 7 + 2) % NAME_SUFFIXES.length]}`;
    const roll = rand();
    let price: number;
    if (roll < 0.42) price = 0.02 + rand() * 4.8;
    else if (roll < 0.78) price = 5 + rand() * 140;
    else if (roll < 0.95) price = 150 + rand() * 900;
    else price = 1200 + rand() * 38_000;
    price = Number(price.toFixed(priceDecimalsFor(price)));

    const change24h = Number((((rand() + rand() + rand()) / 3 - 0.47) * 24).toFixed(2));
    const change7d = Number((change24h + (rand() - 0.45) * 22).toFixed(2));
    const supply = 50_000_000 + rand() * 1_950_000_000;
    const marketCap = price * supply;
    const volume24h = marketCap * (0.012 + rand() * 0.24);
    const absChange = Math.abs(change24h) / 100;
    const high24h = Number((price * (1 + absChange + rand() * 0.03 + 0.004)).toFixed(priceDecimalsFor(price)));
    const low24h = Number((price * (1 - absChange - rand() * 0.02 - 0.004)).toFixed(priceDecimalsFor(price)));
    const statusRoll = rand();
    const status: AssetStatus =
      statusRoll > 0.955 ? "paused" : statusRoll > 0.89 ? "new" : statusRoll > 0.77 ? "volatile" : "live";
    const category = CATEGORIES[(i + Math.floor(rand() * 3)) % CATEGORIES.length];
    const color = CHART_PALETTE[(i + Math.floor(rand() * 6)) % CHART_PALETTE.length];
    const change7dForSpark = change24h + (rand() - 0.5) * 10;

    rows.push({
      id: `inst-${String(i).padStart(5, "0")}`,
      symbol,
      name,
      price,
      change24h,
      change7d,
      marketCap,
      volume24h,
      circulatingSupply: supply,
      high24h,
      low24h,
      sparkline: makeSparkline(price, change7dForSpark, i + 99, 16),
      color,
      category,
      status,
      rank: i + 1,
      description: `${name} (${symbol}) is a simulated ${category} market on the NEXUS demo feed.`,
      updatedAt: now - Math.floor(rand() * 90) * 1000,
      favorite: false,
    });
  }

  allInstrumentsCache = rows;
  return rows;
}

// ---------------------------------------------------------------------------
// Portfolio series + charts
// ---------------------------------------------------------------------------
function seriesLabels(range: TimeRange, count: number, now: Date): string[] {
  const labels: string[] = [];
  const stepMs: Record<TimeRange, number> = {
    "24H": 3_600_000,
    "7D": 6 * 3_600_000,
    "30D": 86_400_000,
    "90D": 2 * 86_400_000,
    "1Y": 7 * 86_400_000,
  };
  for (let i = 0; i < count; i += 1) {
    const date = new Date(now.getTime() - (count - 1 - i) * stepMs[range]);
    if (range === "24H") {
      labels.push(
        date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }),
      );
    } else {
      labels.push(date.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    }
  }
  return labels;
}

const RANGE_START_FACTOR: Record<TimeRange, number> = {
  "24H": 0.982,
  "7D": 0.942,
  "30D": 0.905,
  "90D": 0.812,
  "1Y": 0.662,
};

const RANGE_BENCHMARK_FACTOR: Record<TimeRange, number> = {
  "24H": 0.996,
  "7D": 0.986,
  "30D": 0.962,
  "90D": 0.915,
  "1Y": 0.836,
};

export function generatePortfolioSeries(range: TimeRange): ChartDataPoint[] {
  const points = rangeToPoints(range);
  const rand = mulberry32(hashString(`portfolio-${range}`) + 41);
  const labels = seriesLabels(range, points, new Date());
  const end = TOTAL_PORTFOLIO_VALUE;
  const start = end * RANGE_START_FACTOR[range];
  const benchmarkStart = start * 0.985;
  const benchmarkEnd = end * RANGE_BENCHMARK_FACTOR[range];
  const noiseScale = range === "24H" ? 0.0022 : range === "7D" ? 0.006 : 0.011;
  let walk = 0;
  let benchWalk = 0;
  return labels.map((label, i) => {
    const t = i / (points - 1);
    const progress = 1 - Math.pow(1 - t, 1.15);
    walk = walk * 0.5 + (rand() - 0.5) * 2 * noiseScale;
    benchWalk = benchWalk * 0.55 + (rand() - 0.5) * 2 * noiseScale * 0.65;
    const envelope = Math.sin(Math.PI * t);
    const value = i === points - 1 ? end : lerp(start, end, progress) + end * walk * envelope;
    const benchmark =
      i === points - 1 ? benchmarkEnd : lerp(benchmarkStart, benchmarkEnd, t) + end * benchWalk * envelope;
    return {
      time: label,
      value: Number(value.toFixed(2)),
      benchmark: Number(benchmark.toFixed(2)),
      volume: Number((0.8 + rand() * 2.2).toFixed(2)),
    };
  });
}

export function generateAssetSeries(price: number, range: TimeRange, symbol: string): ChartDataPoint[] {
  const points = rangeToPoints(range);
  const hash = hashString(`${symbol}-${range}`);
  const rand = mulberry32(hash);
  const labels = seriesLabels(range, points, new Date());
  const seedAsset = getAssetPreview(symbol);
  const driftPct =
    (range === "24H" ? seedAsset.change24h : range === "7D" ? seedAsset.change7d : seedAsset.change7d * 1.8) / 100;
  const start = price / (1 + clamp(driftPct, -0.55, 0.75) * (range === "24H" ? 1 : range === "7D" ? 1 : 1.4));
  const noise = range === "24H" ? 0.003 : 0.008;
  let walk = 0;
  return labels.map((label, i) => {
    const t = i / (points - 1);
    walk = walk * 0.55 + (rand() - 0.5) * 2 * noise;
    const envelope = Math.sin(Math.PI * t);
    const value = i === points - 1 ? price : lerp(start, price, t) + price * walk * envelope;
    return {
      time: label,
      value: Number(value.toFixed(priceDecimalsFor(price))),
      benchmark: undefined,
      volume: Number((0.6 + rand() * 2.4).toFixed(2)),
    };
  });
}

export function buildSectorFlow(): SectorFlow[] {
  return [
    { sector: "Layer 1", inflow: 842, outflow: 518, net: 324 },
    { sector: "AI", inflow: 412, outflow: 168, net: 244 },
    { sector: "DeFi", inflow: 386, outflow: 291, net: 95 },
    { sector: "RWA", inflow: 148, outflow: 61, net: 87 },
    { sector: "Layer 2", inflow: 264, outflow: 205, net: 59 },
    { sector: "Gaming", inflow: 72, outflow: 96, net: -24 },
  ];
}

// ---------------------------------------------------------------------------
// Holdings + portfolio
// ---------------------------------------------------------------------------
const HOLDING_SEEDS: { symbol: string; amount: number; avgCost: number }[] = [
  { symbol: "BTC", amount: 1.62, avgCost: 81_240 },
  { symbol: "ETH", amount: 15.4, avgCost: 3_650 },
  { symbol: "SOL", amount: 168, avgCost: 142.3 },
  { symbol: "BNB", amount: 24.5, avgCost: 580.2 },
  { symbol: "LINK", amount: 520, avgCost: 18.24 },
  { symbol: "ARB", amount: 12_000, avgCost: 1.05 },
];

export function buildAllocation(holdings: Holding[], maxSlices = 6): AllocationSlice[] {
  const sorted = [...holdings].sort((a, b) => b.value - a.value);
  if (sorted.length <= maxSlices) {
    return sorted.map((holding) => ({
      name: holding.name,
      symbol: holding.symbol,
      value: holding.value,
      percentage: holding.allocation,
      color: holding.color,
    }));
  }
  const kept = sorted.slice(0, maxSlices - 1);
  const rest = sorted.slice(maxSlices - 1);
  const restValue = rest.reduce((sum, item) => sum + item.value, 0);
  const total = sorted.reduce((sum, item) => sum + item.value, 0);
  return [
    ...kept.map((holding) => ({
      name: holding.name,
      symbol: holding.symbol,
      value: holding.value,
      percentage: holding.allocation,
      color: holding.color,
    })),
    {
      name: "Other",
      symbol: "OTHER",
      value: Number(restValue.toFixed(2)),
      percentage: Number(((restValue / total) * 100).toFixed(2)),
      color: "hsl(var(--chart-6))",
    },
  ];
}

export function buildPortfolio(): PortfolioData {
  const assets = getBaseAssets();
  const priceBySymbol = new Map(assets.map((asset) => [asset.symbol, asset]));
  const holdingsWithoutCash: Holding[] = HOLDING_SEEDS.map((seed) => {
    const asset = priceBySymbol.get(seed.symbol)!;
    const value = seed.amount * asset.price;
    const costBasis = seed.amount * seed.avgCost;
    const pnl = value - costBasis;
    return {
      symbol: seed.symbol,
      name: asset.name,
      amount: seed.amount,
      avgCost: seed.avgCost,
      price: asset.price,
      value,
      costBasis,
      pnl,
      pnlPercent: (pnl / costBasis) * 100,
      allocation: 0,
      color: asset.color,
    };
  });
  const investedValue = holdingsWithoutCash.reduce((sum, holding) => sum + holding.value, 0);
  const cash = Number((TOTAL_PORTFOLIO_VALUE - investedValue).toFixed(2));
  const totalCost = holdingsWithoutCash.reduce((sum, holding) => sum + holding.costBasis, 0) + cash;
  const holdings: Holding[] = [
    ...holdingsWithoutCash,
    {
      symbol: "USDC",
      name: "USD Coin",
      amount: cash,
      avgCost: 1,
      price: 1,
      value: cash,
      costBasis: cash,
      pnl: 0,
      pnlPercent: 0,
      allocation: 0,
      color: "#2775CA",
    },
  ].map((holding) => ({
    ...holding,
    value: Number(holding.value.toFixed(2)),
    allocation: (holding.value / TOTAL_PORTFOLIO_VALUE) * 100,
  }));
  const dayPnl = holdings.reduce((sum, holding) => {
    if (holding.symbol === "USDC") return sum;
    const asset = priceBySymbol.get(holding.symbol);
    return sum + (holding.value * (asset?.change24h ?? 0)) / 100;
  }, 0);
  const previousValue = TOTAL_PORTFOLIO_VALUE - dayPnl;
  const totalPnl = TOTAL_PORTFOLIO_VALUE - totalCost;

  return {
    holdings,
    totalValue: TOTAL_PORTFOLIO_VALUE,
    totalCost: Number(totalCost.toFixed(2)),
    totalPnl: Number(totalPnl.toFixed(2)),
    totalPnlPercent: (totalPnl / totalCost) * 100,
    dayPnl: Number(dayPnl.toFixed(2)),
    dayPnlPercent: (dayPnl / previousValue) * 100,
    cash,
    allocation: buildAllocation(holdings, 7),
    history: generatePortfolioSeries("30D"),
  };
}

// ---------------------------------------------------------------------------
// Orders, order book, trades
// ---------------------------------------------------------------------------
export function buildOrders(now = Date.now()): Order[] {
  const defs: {
    symbol: string;
    side: "buy" | "sell";
    type: "market" | "limit" | "stop";
    amount: number;
    priceOffset: number;
    filledRatio: number;
    status: Order["status"];
    minutesAgo: number;
  }[] = [
    { symbol: "BTC", side: "buy", type: "limit", amount: 0.25, priceOffset: -0.018, filledRatio: 0, status: "open", minutesAgo: 12 },
    { symbol: "SOL", side: "buy", type: "limit", amount: 40, priceOffset: -0.012, filledRatio: 0, status: "open", minutesAgo: 38 },
    { symbol: "ETH", side: "sell", type: "limit", amount: 2.5, priceOffset: 0.024, filledRatio: 0.4, status: "partial", minutesAgo: 64 },
    { symbol: "ARB", side: "buy", type: "market", amount: 4_200, priceOffset: 0, filledRatio: 1, status: "filled", minutesAgo: 96 },
    { symbol: "LINK", side: "sell", type: "stop", amount: 120, priceOffset: -0.035, filledRatio: 1, status: "filled", minutesAgo: 170 },
    { symbol: "SUI", side: "buy", type: "limit", amount: 850, priceOffset: -0.04, filledRatio: 0, status: "cancelled", minutesAgo: 245 },
    { symbol: "AVAX", side: "buy", type: "market", amount: 65, priceOffset: 0, filledRatio: 1, status: "filled", minutesAgo: 310 },
    { symbol: "BTC", side: "sell", type: "limit", amount: 0.18, priceOffset: 0.045, filledRatio: 0, status: "open", minutesAgo: 420 },
  ];
  const assets = getBaseAssets();
  const priceMap = new Map(assets.map((asset) => [asset.symbol, asset.price]));
  return defs.map((def, index) => {
    const marketPrice = priceMap.get(def.symbol) ?? 1;
    const price = def.type === "market" ? marketPrice : marketPrice * (1 + def.priceOffset);
    return {
      id: `ORD-${(98420 - index * 137).toString()}`,
      symbol: def.symbol,
      side: def.side,
      type: def.type,
      amount: def.amount,
      price: Number(price.toFixed(priceDecimalsFor(price))),
      filled: Number((def.amount * def.filledRatio).toFixed(6)),
      status: def.status,
      total: Number((def.amount * price).toFixed(2)),
      createdAt: now - def.minutesAgo * 60_000,
    };
  });
}

function buildOrderBook(price: number, seed: number) {
  const rand = mulberry32(seed);
  const decimals = priceDecimalsFor(price);
  const tick = Math.max(price * 0.0004, 10 ** -decimals);
  const asks: OrderBookLevel[] = [];
  const bids: OrderBookLevel[] = [];
  let askTotal = 0;
  let bidTotal = 0;
  for (let i = 0; i < 9; i += 1) {
    const askPrice = Number((price + tick * (i + 1 + rand() * 0.4)).toFixed(decimals));
    const bidPrice = Number((price - tick * (i + 1 + rand() * 0.4)).toFixed(decimals));
    const askAmount = Number((0.3 + rand() * 5.2).toFixed(4));
    const bidAmount = Number((0.3 + rand() * 5.2).toFixed(4));
    askTotal += askAmount;
    bidTotal += bidAmount;
    asks.push({ price: askPrice, amount: askAmount, total: Number(askTotal.toFixed(4)), depth: 0 });
    bids.push({ price: bidPrice, amount: bidAmount, total: Number(bidTotal.toFixed(4)), depth: 0 });
  }
  const maxTotal = Math.max(askTotal, bidTotal);
  asks.forEach((level, i) => {
    level.depth = clamp(((level.total + (asks[i - 1]?.total ?? 0) * 0.25) / maxTotal) * 100, 8, 100);
  });
  bids.forEach((level, i) => {
    level.depth = clamp(((level.total + (bids[i - 1]?.total ?? 0) * 0.25) / maxTotal) * 100, 8, 100);
  });
  return { asks: asks.reverse(), bids };
}

function buildRecentTrades(price: number, seed: number, now: number): RecentTrade[] {
  const rand = mulberry32(seed + 11);
  const decimals = priceDecimalsFor(price);
  return Array.from({ length: 10 }, (_, i) => {
    const side: "buy" | "sell" = rand() > 0.46 ? "buy" : "sell";
    return {
      id: `trd-${seed}-${i}`,
      price: Number((price * (1 + (rand() - 0.5) * 0.0016)).toFixed(decimals)),
      amount: Number((0.02 + rand() * 2.8).toFixed(4)),
      side,
      timestamp: now - i * (9000 + Math.floor(rand() * 14000)),
    };
  });
}

export function buildAssetDetail(symbolInput: string, range: TimeRange = "7D"): AssetDetail {
  const asset = getAssetPreview(symbolInput);
  const seed = hashString(asset.symbol);
  const rand = mulberry32(seed + 5);
  const now = Date.now();
  return {
    ...asset,
    maxSupply: BASE_BY_SYMBOL.get(asset.symbol)?.maxSupply ?? null,
    high52w: Number((asset.price * (1.28 + rand() * 0.42)).toFixed(priceDecimalsFor(asset.price))),
    low52w: Number((asset.price * (0.42 + rand() * 0.22)).toFixed(priceDecimalsFor(asset.price))),
    sentiment: Math.round(clamp(52 + asset.change24h * 2.4 + rand() * 18, 12, 95)),
    website: BASE_BY_SYMBOL.get(asset.symbol)?.website ?? "nexus.trade",
    series: generateAssetSeries(asset.price, range, asset.symbol),
    orderBook: buildOrderBook(asset.price, seed),
    recentTrades: buildRecentTrades(asset.price, seed, now),
  };
}

// ---------------------------------------------------------------------------
// Activity, tasks, calendar, notifications, system health
// ---------------------------------------------------------------------------
export function buildActivityEvents(now = Date.now()): ActivityEvent[] {
  const min = 60_000;
  return [
    {
      id: "act-01",
      type: "trade",
      title: "Bought 0.42 BTC",
      detail: "Market order filled at $94,182.40",
      actor: "Avery Chen",
      timestamp: now - 3 * min,
      value: "+$39,556.61",
      severity: "success",
    },
    {
      id: "act-02",
      type: "alert",
      title: "Price alert triggered",
      detail: "SOL crossed above the $185.00 resistance level",
      actor: "NEXUS Signals",
      timestamp: now - 14 * min,
      value: "$188.34",
      severity: "info",
    },
    {
      id: "act-03",
      type: "order",
      title: "Limit order placed",
      detail: "Buy 0.25 BTC @ $92,500 · GTC",
      actor: "Avery Chen",
      timestamp: now - 27 * min,
      value: "$23,125.00",
      severity: "neutral",
    },
    {
      id: "act-04",
      type: "deposit",
      title: "Deposit confirmed",
      detail: "25,000 USDC credited to the trading account",
      actor: "Treasury wallet",
      timestamp: now - 48 * min,
      value: "+$25,000.00",
      severity: "success",
    },
    {
      id: "act-05",
      type: "system",
      title: "AI rebalance complete",
      detail: "Momentum Alpha rotated 8.4% into Layer 1 basket",
      actor: "Strategy engine",
      timestamp: now - 72 * min,
      severity: "info",
    },
    {
      id: "act-06",
      type: "trade",
      title: "Sold 120 LINK",
      detail: "Stop-limit order filled at $22.86",
      actor: "Avery Chen",
      timestamp: now - 124 * min,
      value: "+$2,743.20",
      severity: "success",
    },
    {
      id: "act-07",
      type: "alert",
      title: "Volatility notice",
      detail: "ETH 1h realized volatility is above the 30-day 80th percentile",
      actor: "Risk monitor",
      timestamp: now - 168 * min,
      severity: "warning",
    },
    {
      id: "act-08",
      type: "withdrawal",
      title: "Withdrawal confirmed",
      detail: "12,500 USDC sent to the verified cold vault",
      actor: "Treasury multisig",
      timestamp: now - 260 * min,
      value: "-$12,500.00",
      severity: "neutral",
    },
    {
      id: "act-09",
      type: "system",
      title: "Settlement bridge degraded",
      detail: "Latency is 2.4x the baseline. Settlement is still processing.",
      actor: "System monitor",
      timestamp: now - 380 * min,
      severity: "warning",
    },
    {
      id: "act-10",
      type: "order",
      title: "Partial fill on ETH sell",
      detail: "1.00 of 2.50 ETH filled at $3,494.10",
      actor: "Matching engine",
      timestamp: now - 520 * min,
      value: "$3,494.10",
      severity: "info",
    },
    {
      id: "act-11",
      type: "trade",
      title: "Bought 4,200 ARB",
      detail: "Market order filled at $0.9142",
      actor: "Avery Chen",
      timestamp: now - 690 * min,
      value: "-$3,839.64",
      severity: "neutral",
    },
    {
      id: "act-12",
      type: "system",
      title: "Weekly report ready",
      detail: "Performance report for week 51 is ready to download",
      actor: "NEXUS Reports",
      timestamp: now - 1_440 * min,
      severity: "info",
    },
  ];
}

export function buildTasks(): TaskItem[] {
  return [
    { id: "task-1", label: "Review BTC hedge before FOMC minutes", done: false, due: "Today · 16:00", priority: "high" },
    { id: "task-2", label: "Rebalance AI basket to 8% target weight", done: false, due: "Today · 18:30", priority: "medium" },
    { id: "task-3", label: "Confirm cold-vault withdrawal limits", done: true, due: "Dec 23", priority: "high" },
    { id: "task-4", label: "Export Q4 realized P&L for tax review", done: false, due: "Dec 27", priority: "medium" },
    { id: "task-5", label: "Test settlement bridge failover route", done: false, due: "Dec 29", priority: "low" },
  ];
}

export function buildCalendarEvents(now = new Date()): CalendarEvent[] {
  const day = (offset: number) =>
    new Date(now.getTime() + offset * 86_400_000).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  return [
    { id: "cal-1", title: "FOMC minutes release", date: day(1), time: "18:00 UTC", kind: "macro", impact: "high" },
    { id: "cal-2", title: "ETH weekly options expiry", date: day(2), time: "08:00 UTC", kind: "expiry", impact: "medium" },
    { id: "cal-3", title: "ARB token unlock · 92.6M", date: day(3), time: "12:00 UTC", kind: "unlock", impact: "high" },
    { id: "cal-4", title: "US CPI print", date: day(5), time: "13:30 UTC", kind: "macro", impact: "high" },
    { id: "cal-5", title: "SUI perpetual listing", date: day(6), time: "09:00 UTC", kind: "listing", impact: "low" },
  ];
}

export function buildServices(): SystemService[] {
  return [
    { name: "Matching engine", status: "operational", uptime: 99.99, latency: 12, icon: "cpu" },
    { name: "Market data feed", status: "operational", uptime: 99.98, latency: 24, icon: "radio" },
    { name: "Order gateway", status: "operational", uptime: 99.97, latency: 31, icon: "zap" },
    { name: "Settlement bridge", status: "degraded", uptime: 97.42, latency: 184, icon: "globe" },
  ];
}

export function buildNotifications(now = Date.now()): NotificationItem[] {
  const min = 60_000;
  return [
    {
      id: "ntf-01",
      title: "BTC broke $94,000",
      body: "Your price alert for BTC/USD was triggered. Momentum is positive on the 1h chart.",
      timestamp: now - 4 * min,
      read: false,
      tone: "success",
    },
    {
      id: "ntf-02",
      title: "Limit buy filled",
      body: "Bought 40 SOL at $184.20. The position is now 11.1% of your portfolio.",
      timestamp: now - 22 * min,
      read: false,
      tone: "primary",
    },
    {
      id: "ntf-03",
      title: "Risk notice · ETH volatility",
      body: "ETH 1h realized volatility is above the 30-day 80th percentile. Review open orders.",
      timestamp: now - 68 * min,
      read: false,
      tone: "warning",
    },
    {
      id: "ntf-04",
      title: "Weekly performance report",
      body: "Your portfolio gained 4.8% this week, 2.1% ahead of the benchmark.",
      timestamp: now - 6 * 60 * min,
      read: true,
      tone: "info",
    },
    {
      id: "ntf-05",
      title: "Deposit confirmed",
      body: "25,000 USDC was credited to your trading account.",
      timestamp: now - 26 * 60 * min,
      read: true,
      tone: "success",
    },
  ];
}

// ---------------------------------------------------------------------------
// Overview + metrics
// ---------------------------------------------------------------------------
function buildOverviewMetrics(): Metric[] {
  const rand = mulberry32(901);
  const walk = (start: number, drift: number, seed: number) => {
    const r = mulberry32(seed);
    return Array.from({ length: 24 }, (_, i) => {
      const noise = (r() - 0.5) * Math.abs(drift) * 1.7;
      return Number((start + (drift * start * i) / 23 + noise).toFixed(2));
    });
  };
  void rand;
  return [
    {
      id: "metric-balance",
      label: "Total portfolio value",
      value: TOTAL_PORTFOLIO_VALUE,
      format: "currency",
      change: 4.82,
      changeLabel: "vs yesterday",
      trend: "up",
      tone: "primary",
      sparkline: walk(268_400, 0.0615, 11),
      hint: "Across 7 assets and 3 venues",
      icon: "wallet",
    },
    {
      id: "metric-pnl",
      label: "24h trading P&L",
      value: 12_486.2,
      format: "currency",
      change: 6.14,
      changeLabel: "vs 7-day average",
      trend: "up",
      tone: "success",
      sparkline: walk(10_200, 0.224, 22),
      hint: "Realized + unrealized, net of fees",
      icon: "chart",
    },
    {
      id: "metric-positions",
      label: "Open positions",
      value: 18,
      format: "number",
      change: 2,
      changeLabel: "opened this week",
      trend: "up",
      tone: "secondary",
      sparkline: walk(15, 0.2, 33),
      hint: "6 long-term · 12 tactical",
      icon: "layers",
    },
    {
      id: "metric-winrate",
      label: "Win rate · 30 days",
      value: 68.4,
      format: "percent",
      change: 2.6,
      changeLabel: "vs prior 30 days",
      trend: "up",
      tone: "info",
      sparkline: walk(63.2, 0.082, 44),
      hint: "142 closed trades · 1.84 profit factor",
      icon: "target",
    },
  ];
}

export function buildOverviewData(): OverviewData {
  const portfolio = buildPortfolio();
  return {
    metrics: buildOverviewMetrics(),
    allocation: buildAllocation(portfolio.holdings, 6),
    sectorFlow: buildSectorFlow(),
    activity: buildActivityEvents(),
    tasks: buildTasks(),
    services: buildServices(),
    calendar: buildCalendarEvents(),
    notifications: buildNotifications(),
    lastUpdated: Date.now(),
    user: CURRENT_USER,
  };
}

// ---------------------------------------------------------------------------
// Markets overview
// ---------------------------------------------------------------------------
export function buildMarketsOverview(): MarketsOverview {
  const assets = getBaseAssets();
  const toLeaderboard = (asset: Asset): LeaderboardRow => ({
    rank: asset.rank,
    symbol: asset.symbol,
    name: asset.name,
    price: asset.price,
    change24h: asset.change24h,
    change7d: asset.change7d,
    volume24h: asset.volume24h,
    marketCap: asset.marketCap,
    sparkline: asset.sparkline,
    color: asset.color,
    category: asset.category,
    status: asset.status,
  });
  const ranked = assets.map(toLeaderboard);
  const gainers = [...ranked].sort((a, b) => b.change24h - a.change24h).slice(0, 5);
  const losers = [...ranked].sort((a, b) => a.change24h - b.change24h).slice(0, 5);
  const totalMarketCap = assets.reduce((sum, asset) => sum + asset.marketCap, 0) * 1.18;
  const totalVolume = assets.reduce((sum, asset) => sum + asset.volume24h, 0) * 1.12;
  const dominanceColors = ["#F7931A", "#8C9EFF", "#14F195", "#F3BA2F", "#7DD3FC"];
  const top = assets.slice(0, 5);
  const dominanceValue = top.reduce((sum, asset) => sum + asset.marketCap, 0) * 1.32;
  const dominance: AllocationSlice[] = top.map((asset, index) => ({
    name: asset.name,
    symbol: asset.symbol,
    value: asset.marketCap,
    percentage: (asset.marketCap / dominanceValue) * 100,
    color: dominanceColors[index],
  }));
  const otherDominance = 100 - dominance.reduce((sum, item) => sum + item.percentage, 0);
  const btc = assets.find((asset) => asset.symbol === "BTC")!;
  const btcDominance = (btc.marketCap / dominanceValue) * 100 + 1.9;

  const metrics: Metric[] = [
    {
      id: "mkt-cap",
      label: "Total market cap",
      value: totalMarketCap,
      format: "compactCurrency",
      change: 2.38,
      changeLabel: "24h",
      trend: "up",
      tone: "primary",
      sparkline: generatePortfolioSeries("7D").map((point) => point.value),
      hint: "Global crypto market value",
      icon: "pulse",
    },
    {
      id: "mkt-vol",
      label: "24h volume",
      value: totalVolume,
      format: "compactCurrency",
      change: 8.14,
      changeLabel: "vs 7-day average",
      trend: "up",
      tone: "success",
      sparkline: generatePortfolioSeries("7D").map((point) => point.benchmark ?? point.value),
      hint: "Spot + perpetual futures",
      icon: "chart",
    },
    {
      id: "mkt-btc",
      label: "BTC dominance",
      value: btcDominance,
      format: "percent",
      change: -0.32,
      changeLabel: "24h",
      trend: "down",
      tone: "warning",
      sparkline: generatePortfolioSeries("30D").slice(0, 24).map((point) => point.benchmark ?? point.value),
      hint: "Share of tracked market cap",
      icon: "layers",
    },
    {
      id: "mkt-fear",
      label: "Fear & greed index",
      value: 72,
      format: "number",
      change: 4,
      changeLabel: "points this week",
      trend: "up",
      tone: "warning",
      sparkline: buildOverviewMetrics()[0].sparkline,
      hint: "Greed — sentiment is heating up",
      icon: "target",
    },
  ];

  return {
    metrics,
    gainers,
    losers,
    sectors: buildSectorFlow(),
    dominance,
    totalMarketCap,
    totalVolume,
    btcDominance,
  };
}

// ---------------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------------
export function buildAnalytics(): AnalyticsData {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const strategyReturns = [3.2, -1.4, 5.8, 2.1, 6.4, -0.8, 4.2, 7.1, 1.9, 5.4, -2.1, 4.8];
  const benchmarkReturns = [1.2, 0.4, 2.6, 0.9, 3.1, -1.2, 2.0, 3.4, 0.6, 2.2, -0.9, 1.8];
  const monthlyReturns: MonthlyReturn[] = months.map((month, index) => ({
    month,
    strategy: strategyReturns[index],
    benchmark: benchmarkReturns[index],
  }));

  const rand = mulberry32(4242);
  let cumulative = 0;
  const hourlyPnl: ChartDataPoint[] = Array.from({ length: 24 }, (_, i) => {
    cumulative += (rand() - 0.38) * 420;
    return {
      time: `${String(i).padStart(2, "0")}:00`,
      value: Number(cumulative.toFixed(2)),
    };
  });

  const strategies: StrategyPerformance[] = [
    { name: "Momentum Alpha", trades: 48, winRate: 72.9, pnl: 18_420.4, sharpe: 2.14, tone: "primary" },
    { name: "Funding Arbitrage", trades: 36, winRate: 83.3, pnl: 9_860.2, sharpe: 3.08, tone: "success" },
    { name: "Breakout Grid", trades: 41, winRate: 61.0, pnl: 4_120.8, sharpe: 1.36, tone: "secondary" },
    { name: "Mean Reversion", trades: 17, winRate: 52.9, pnl: -1_284.6, sharpe: 0.42, tone: "warning" },
  ];

  const portfolio = buildPortfolio();
  const metrics: Metric[] = [
    {
      id: "an-return",
      label: "Net return · YTD",
      value: 34.82,
      format: "percent",
      change: 6.4,
      changeLabel: "vs benchmark",
      trend: "up",
      tone: "success",
      sparkline: strategyReturns.map((value) => 100 + value),
      hint: "After fees and funding",
      icon: "chart",
    },
    {
      id: "an-sharpe",
      label: "Sharpe ratio",
      value: 2.41,
      format: "number",
      change: 0.18,
      changeLabel: "vs last quarter",
      trend: "up",
      tone: "primary",
      sparkline: [1.8, 1.9, 2.0, 1.95, 2.1, 2.2, 2.15, 2.3, 2.41],
      hint: "Annualized, risk-free rate 4.1%",
      icon: "target",
    },
    {
      id: "an-drawdown",
      label: "Max drawdown",
      value: -6.24,
      format: "percent",
      change: 1.82,
      changeLabel: "recovery from low",
      trend: "up",
      tone: "warning",
      sparkline: [0, -1.2, -0.8, -2.4, -3.1, -5.2, -6.24, -4.8, -3.9],
      hint: "Peak-to-trough, 90-day window",
      icon: "pulse",
    },
    {
      id: "an-winrate",
      label: "Win rate",
      value: 68.4,
      format: "percent",
      change: 2.6,
      changeLabel: "vs prior period",
      trend: "up",
      tone: "info",
      sparkline: [58, 60, 61, 63, 62, 65, 66, 67, 68.4],
      hint: "142 closed trades",
      icon: "layers",
    },
  ];

  return {
    metrics,
    monthlyReturns,
    strategies,
    risk: {
      sharpe: 2.41,
      sortino: 3.18,
      maxDrawdown: -6.24,
      volatility: 14.8,
      beta: 0.82,
      var95: -2.16,
    },
    exposure: buildAllocation(portfolio.holdings, 6),
    hourlyPnl,
  };
}

export function formatMetricHint(metric: Metric) {
  return `${metric.label} · ${metric.hint} · ${formatCurrency(metric.value)}`;
}

export function formatMarketCap(value: number) {
  return formatCompactCurrency(value);
}
