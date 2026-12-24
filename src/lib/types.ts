// ---------------------------------------------------------------------------
// Shared domain models for the NEXUS crypto terminal.
// ---------------------------------------------------------------------------

export type TrendDirection = "up" | "down" | "flat";
export type Tone = "primary" | "secondary" | "success" | "warning" | "danger" | "info" | "neutral";
export type NumberFormat = "currency" | "compactCurrency" | "number" | "percent" | "compact";
export type TimeRange = "24H" | "7D" | "30D" | "90D" | "1Y";
export type AssetCategory =
  | "Layer 1"
  | "Layer 2"
  | "DeFi"
  | "AI"
  | "Meme"
  | "Infrastructure"
  | "RWA"
  | "Gaming";
export type AssetStatus = "live" | "volatile" | "paused" | "new";

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  avatarGradient: string;
  plan: string;
  joinedAt: string;
}

export interface Metric {
  id: string;
  label: string;
  value: number;
  format: NumberFormat;
  change: number;
  changeLabel: string;
  trend: TrendDirection;
  tone: Tone;
  sparkline: number[];
  hint: string;
  icon: "wallet" | "chart" | "layers" | "target" | "pulse";
}

export interface ChartDataPoint {
  time: string;
  value: number;
  benchmark?: number;
  volume?: number;
}

export interface Asset {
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
  sparkline: number[];
  color: string;
  category: AssetCategory;
  status: AssetStatus;
  rank: number;
  description: string;
}

export interface MarketRow extends Asset {
  id: string;
  updatedAt: number;
  note?: string;
  favorite: boolean;
}

/** Generic table row contract requested by the dashboard specification. */
export interface TableRow extends MarketRow {}

export interface MarketQuery {
  page: number;
  pageSize: number;
  search?: string;
  status?: AssetStatus | "all";
  category?: AssetCategory | "all";
  sortBy?: string;
  sortDir?: "asc" | "desc";
  favoritesOnly?: boolean;
  hiddenIds?: string[];
}

export interface MarketRowsResult {
  rows: MarketRow[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  /** Aggregate counts for the full filtered set (ignoring pagination). */
  filteredTotal: number;
}

export interface ActivityEvent {
  id: string;
  type: "trade" | "alert" | "deposit" | "withdrawal" | "system" | "order";
  title: string;
  detail: string;
  actor: string;
  timestamp: number;
  value?: string;
  severity: "success" | "info" | "warning" | "danger" | "neutral";
}

export interface TaskItem {
  id: string;
  label: string;
  done: boolean;
  due: string;
  priority: "low" | "medium" | "high";
}

export interface SystemService {
  name: string;
  status: "operational" | "degraded" | "down";
  uptime: number;
  latency: number;
  icon: "cpu" | "radio" | "zap" | "globe";
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  kind: "macro" | "unlock" | "listing" | "expiry";
  impact: "high" | "medium" | "low";
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  tone: Tone;
}

export interface AllocationSlice {
  name: string;
  symbol: string;
  value: number;
  percentage: number;
  color: string;
}

export interface SectorFlow {
  sector: string;
  inflow: number;
  outflow: number;
  net: number;
}

export interface OverviewData {
  metrics: Metric[];
  allocation: AllocationSlice[];
  sectorFlow: SectorFlow[];
  activity: ActivityEvent[];
  tasks: TaskItem[];
  services: SystemService[];
  calendar: CalendarEvent[];
  notifications: NotificationItem[];
  lastUpdated: number;
  user: User;
}

export interface Holding {
  symbol: string;
  name: string;
  amount: number;
  avgCost: number;
  price: number;
  value: number;
  costBasis: number;
  pnl: number;
  pnlPercent: number;
  allocation: number;
  color: string;
}

export interface Order {
  id: string;
  symbol: string;
  side: "buy" | "sell";
  type: "market" | "limit" | "stop";
  amount: number;
  price: number;
  filled: number;
  status: "filled" | "open" | "cancelled" | "partial";
  total: number;
  createdAt: number;
}

export interface OrderBookLevel {
  price: number;
  amount: number;
  total: number;
  depth: number;
}

export interface RecentTrade {
  id: string;
  price: number;
  amount: number;
  side: "buy" | "sell";
  timestamp: number;
}

export interface AssetDetail extends Asset {
  maxSupply: number | null;
  high52w: number;
  low52w: number;
  sentiment: number;
  website: string;
  series: ChartDataPoint[];
  orderBook: { asks: OrderBookLevel[]; bids: OrderBookLevel[] };
  recentTrades: RecentTrade[];
}

export interface StrategyPerformance {
  name: string;
  trades: number;
  winRate: number;
  pnl: number;
  sharpe: number;
  tone: Tone;
}

export interface MonthlyReturn {
  month: string;
  strategy: number;
  benchmark: number;
}

export interface AnalyticsData {
  metrics: Metric[];
  monthlyReturns: MonthlyReturn[];
  strategies: StrategyPerformance[];
  risk: {
    sharpe: number;
    sortino: number;
    maxDrawdown: number;
    volatility: number;
    beta: number;
    var95: number;
  };
  exposure: AllocationSlice[];
  hourlyPnl: ChartDataPoint[];
}

export interface PortfolioData {
  holdings: Holding[];
  totalValue: number;
  totalCost: number;
  totalPnl: number;
  totalPnlPercent: number;
  dayPnl: number;
  dayPnlPercent: number;
  cash: number;
  allocation: AllocationSlice[];
  history: ChartDataPoint[];
}

export interface LeaderboardRow {
  rank: number;
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  change7d: number;
  volume24h: number;
  marketCap: number;
  sparkline: number[];
  color: string;
  category: AssetCategory;
  status: AssetStatus;
}

export interface MarketsOverview {
  metrics: Metric[];
  gainers: LeaderboardRow[];
  losers: LeaderboardRow[];
  sectors: SectorFlow[];
  dominance: AllocationSlice[];
  totalMarketCap: number;
  totalVolume: number;
  btcDominance: number;
}

export interface NetworkNode {
  id: string;
  label: string;
  region: string;
  latency: number;
  load: number;
  status: "online" | "syncing";
}
