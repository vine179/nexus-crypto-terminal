"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronDown,
  History,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { PageHeader, SectionHeading } from "@/components/ui/PageHeader";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { StatusBadge, Pill } from "@/components/ui/StatusBadge";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { EmptyState } from "@/components/ui/EmptyState";
import { PanelSkeleton } from "@/components/ui/Skeletons";
import { AssetPriceChart } from "@/components/charts/AssetPriceChart";
import { OrderBookPanel } from "@/components/markets/OrderBookPanel";
import { useUI } from "@/components/providers";
import { fetchAssetDetail, fetchOrders, fetchPortfolio } from "@/lib/api/dashboard";
import { getAssetPreview, getBaseAssets } from "@/lib/mock-data";
import type { Order, TimeRange } from "@/lib/types";
import {
  cn,
  formatCurrency,
  formatPercent,
  formatPrice,
  formatTokenAmount,
  trendTextClass,
} from "@/lib/utils";

type OrderSide = "buy" | "sell";
type OrderType = "market" | "limit" | "stop";
const FEE_RATE = 0.001;

function formatQty(value: number) {
  if (!Number.isFinite(value) || value <= 0) return "";
  const decimals = value >= 1 ? 4 : 6;
  return value.toFixed(decimals).replace(/\.?0+$/, "");
}

function OrdersPanel({
  orders,
  isLoading,
  error,
  onRetry,
}: {
  orders: Order[];
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}) {
  return (
    <GlassPanel hover className="flex h-full min-w-0 flex-col p-4 sm:p-5">
      <SectionHeading
        icon={History}
        eyebrow="Order log"
        title="Orders"
        subtitle="Session orders and recent simulated fills"
        action={<Pill tone="primary">{orders.length} shown</Pill>}
      />
      <div className="mt-4 flex-1 border-t border-border/45 pt-3">
        {isLoading ? (
          <PanelSkeleton lines={5} />
        ) : error ? (
          <EmptyState
            compact
            icon={AlertTriangle}
            title="Orders unavailable"
            description={error.message || "The order log did not respond."}
            action={
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            }
          />
        ) : orders.length === 0 ? (
          <EmptyState
            compact
            icon={History}
            title="No orders yet"
            description="Place an order from the ticket and it will appear here immediately."
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-2xl border border-border/50 md:block">
              <table className="w-full min-w-[480px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border/55 bg-foreground/[0.028]">
                    {["Instrument", "Side", "Amount", "Price", "Status"].map((label, index) => (
                      <th
                        key={label}
                        scope="col"
                        className={cn(
                          "whitespace-nowrap px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground",
                          index >= 2 && index <= 3 && "text-right",
                        )}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const meta = getAssetPreview(order.symbol);
                    return (
                      <tr
                        key={order.id}
                        className="border-b border-border/40 transition-colors last:border-b-0 hover:bg-foreground/[0.03]"
                      >
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <CoinIcon symbol={order.symbol} color={meta.color} size="xs" />
                            <div className="min-w-0">
                              <p className="font-mono text-xs font-semibold tracking-wide text-foreground">
                                {order.symbol}
                                <span className="text-muted-foreground">/USD</span>
                              </p>
                              <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[10px] text-muted-foreground">
                                <span className="capitalize">
                                  {order.type} · {order.id}
                                </span>
                                <span aria-hidden="true">·</span>
                                <RelativeTime
                                  timestamp={order.createdAt}
                                  tooltip={false}
                                  className="text-[10px] text-muted-foreground"
                                />
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusBadge status={order.side} />
                        </td>
                        <td className="tabular px-3 py-2.5 text-right font-mono text-[11px] text-foreground">
                          {formatTokenAmount(order.amount)}
                        </td>
                        <td className="tabular px-3 py-2.5 text-right font-mono text-[11px] text-foreground">
                          {formatPrice(order.price)}
                        </td>
                        <td className="px-3 py-2.5">
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <ul className="space-y-2.5 md:hidden">
              {orders.map((order) => {
                const meta = getAssetPreview(order.symbol);
                return (
                  <li key={order.id} className="rounded-2xl border border-border/55 bg-foreground/[0.025] p-3.5">
                    <div className="flex items-start gap-2.5">
                      <CoinIcon symbol={order.symbol} color={meta.color} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-xs font-semibold tracking-wide text-foreground">
                          {order.symbol}
                          <span className="text-muted-foreground">/USD</span>
                        </p>
                        <p className="mt-0.5 text-[10px] capitalize text-muted-foreground">
                          {order.type} · {order.id}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <StatusBadge status={order.side} />
                        <StatusBadge status={order.status} showDot={false} />
                      </div>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-border/45 pt-2.5">
                      <div>
                        <dt className="hud-label !text-[9px]">Amount</dt>
                        <dd className="tabular mt-1 font-mono text-[11px] text-foreground">
                          {formatTokenAmount(order.amount)}
                        </dd>
                      </div>
                      <div>
                        <dt className="hud-label !text-[9px]">Price</dt>
                        <dd className="tabular mt-1 font-mono text-[11px] text-foreground">
                          {formatPrice(order.price)}
                        </dd>
                      </div>
                      <div className="text-right">
                        <dt className="hud-label !text-[9px]">Total</dt>
                        <dd className="tabular mt-1 font-mono text-[11px] text-foreground">
                          {formatCurrency(order.total, 2)}
                        </dd>
                      </div>
                    </dl>
                    <p className="mt-2 text-right font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                      <RelativeTime timestamp={order.createdAt} tooltip={false} />
                    </p>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </GlassPanel>
  );
}

export function TradePageView({ initialSymbol }: { initialSymbol: string }) {
  const router = useRouter();
  const { toast } = useUI();
  const baseAssets = useMemo(() => getBaseAssets(), []);

  const [symbol, setSymbol] = useState(initialSymbol);
  const [range, setRange] = useState<TimeRange>("7D");
  const [side, setSide] = useState<OrderSide>("buy");
  const [orderType, setOrderType] = useState<OrderType>("limit");
  const [amount, setAmount] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [localOrders, setLocalOrders] = useState<Order[]>([]);
  const [cashDelta, setCashDelta] = useState(0);
  const [baseDeltas, setBaseDeltas] = useState<Record<string, number>>({});

  const preview = getAssetPreview(symbol);

  useEffect(() => {
    setAmount("");
    setFormError(null);
    setLimitPrice(String(getAssetPreview(symbol).price));
  }, [symbol]);

  const assetQuery = useQuery({
    queryKey: ["asset-detail", symbol, range],
    queryFn: () => fetchAssetDetail(symbol, range),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const portfolioQuery = useQuery({
    queryKey: ["portfolio"],
    queryFn: fetchPortfolio,
    staleTime: 60_000,
  });

  const ordersQuery = useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrders,
    staleTime: 30_000,
  });

  const assetData = assetQuery.data?.symbol === symbol ? assetQuery.data : undefined;
  const asset = assetData ?? preview;
  const chartLoading = assetQuery.isFetching;
  const chartError =
    assetQuery.isError && !assetQuery.isFetching
      ? assetQuery.error instanceof Error
        ? assetQuery.error
        : new Error("The instrument feed did not respond.")
      : null;

  const portfolio = portfolioQuery.data;
  const balanceReady = Boolean(portfolio) && !portfolioQuery.isLoading;
  const baseBalance = Math.max(
    0,
    (portfolio?.holdings.find((holding) => holding.symbol === symbol)?.amount ?? 0) + (baseDeltas[symbol] ?? 0),
  );
  const availableCash = Math.max(0, (portfolio?.cash ?? 0) + cashDelta);

  const effectivePrice = orderType === "market" ? asset.price : Number(limitPrice);
  const amountNumber = Number(amount);
  const validAmount = Number.isFinite(amountNumber) && amountNumber > 0;
  const validPrice = Number.isFinite(effectivePrice) && effectivePrice > 0;
  const orderValue = validAmount && validPrice ? amountNumber * effectivePrice : 0;
  const fee = orderValue * FEE_RATE;
  const totalCost = orderValue + fee;
  const netProceeds = orderValue - fee;

  const orders = useMemo(
    () => [...localOrders, ...(ordersQuery.data ?? [])].slice(0, 12),
    [localOrders, ordersQuery.data],
  );

  const selectorAssets = useMemo(() => {
    if (baseAssets.some((item) => item.symbol === symbol)) return baseAssets;
    return [getAssetPreview(symbol), ...baseAssets];
  }, [baseAssets, symbol]);

  const handleSymbolChange = (next: string) => {
    if (next === symbol) return;
    setSymbol(next);
    router.replace(`/trade?symbol=${encodeURIComponent(next)}`, { scroll: false });
  };

  const changeSide = (next: OrderSide) => {
    setSide(next);
    setFormError(null);
  };

  const changeType = (next: OrderType) => {
    setOrderType(next);
    setFormError(null);
    if (next !== "market" && (!limitPrice || Number(limitPrice) <= 0)) {
      setLimitPrice(String(asset.price));
    }
  };

  const applyPercent = (percent: number) => {
    setFormError(null);
    const price = validPrice ? effectivePrice : asset.price;
    if (side === "buy") {
      const budget = availableCash * percent;
      setAmount(formatQty(price > 0 ? budget / (price * (1 + FEE_RATE)) : 0));
    } else {
      setAmount(formatQty(baseBalance * percent));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    if (!balanceReady) {
      setFormError("Available balance is still loading. Try again in a moment.");
      return;
    }
    if (!validAmount) {
      setFormError("Enter an order amount greater than 0.");
      return;
    }
    if (!validPrice) {
      setFormError(
        orderType === "market"
          ? "The market price is unavailable. Retry in a moment."
          : `Enter a valid ${orderType} price greater than 0.`,
      );
      return;
    }
    const gross = amountNumber * effectivePrice;
    const feeAmount = gross * FEE_RATE;
    if (side === "buy" && gross + feeAmount > availableCash + 1e-6) {
      setFormError(`Insufficient USDC balance. Available: ${formatCurrency(availableCash, 2)}.`);
      return;
    }
    if (side === "sell" && amountNumber > baseBalance + 1e-9) {
      setFormError(
        `Insufficient ${symbol} balance. Available: ${formatTokenAmount(baseBalance)} ${symbol}.`,
      );
      return;
    }

    const capturedSymbol = symbol;
    const capturedSide = side;
    const capturedType = orderType;
    const capturedPrice = effectivePrice;
    const capturedAmount = Number(amountNumber.toFixed(6));
    const capturedFee = feeAmount;
    setSubmitting(true);

    window.setTimeout(() => {
      const filled = capturedType === "market";
      const newOrder: Order = {
        id: `ORD-${Date.now().toString().slice(-6)}`,
        symbol: capturedSymbol,
        side: capturedSide,
        type: capturedType,
        amount: capturedAmount,
        price: capturedPrice,
        filled: filled ? capturedAmount : 0,
        status: filled ? "filled" : "open",
        total: Number(gross.toFixed(2)),
        createdAt: Date.now(),
      };
      setLocalOrders((previous) => [newOrder, ...previous]);
      if (filled) {
        if (capturedSide === "buy") {
          setCashDelta((previous) => previous - (gross + capturedFee));
          setBaseDeltas((previous) => ({
            ...previous,
            [capturedSymbol]: (previous[capturedSymbol] ?? 0) + capturedAmount,
          }));
        } else {
          setBaseDeltas((previous) => ({
            ...previous,
            [capturedSymbol]: (previous[capturedSymbol] ?? 0) - capturedAmount,
          }));
          setCashDelta((previous) => previous + (gross - capturedFee));
        }
      }
      setSubmitting(false);
      setAmount("");
      toast({
        title: filled
          ? `${capturedSide === "buy" ? "Buy" : "Sell"} order filled`
          : `${capturedType === "limit" ? "Limit" : "Stop"} ${capturedSide} order placed`,
        description: `${formatTokenAmount(capturedAmount)} ${capturedSymbol} @ ${formatPrice(capturedPrice)} · ${
          capturedSide === "buy" ? "cost" : "proceeds"
        } ${formatCurrency(capturedSide === "buy" ? gross + capturedFee : gross - capturedFee, 2)}${
          filled ? "" : " · resting open"
        }`,
        variant: filled ? "success" : "info",
      });
    }, 650);
  };

  const changePositive = asset.change24h >= 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Execution desk · Simulated trading"
        title={
          <>
            Trade with <span className="text-gradient">precision.</span>
          </>
        }
        description="Read the depth, size the order and route it from one focused ticket. All fills are simulated and stay in this browser session."
      >
        <div className="relative">
          <CoinIcon
            symbol={preview.symbol}
            color={preview.color}
            size="xs"
            className="pointer-events-none absolute left-2.5 top-1/2 z-10 -translate-y-1/2"
          />
          <label htmlFor="trade-symbol" className="sr-only">
            Select market
          </label>
          <select
            id="trade-symbol"
            value={symbol}
            onChange={(event) => handleSymbolChange(event.target.value)}
            className="glass-inset h-11 w-full appearance-none rounded-xl pl-11 pr-9 font-mono text-xs font-semibold text-foreground focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25 sm:w-[160px]"
          >
            {selectorAssets.map((item) => (
              <option key={item.symbol} value={item.symbol}>
                {item.symbol}/USD
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <span className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.035] px-3.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          Paper trading
        </span>
      </PageHeader>

      {/* Instrument strip */}
      <GlassPanel hover className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3">
          <CoinIcon symbol={preview.symbol} color={preview.color} size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-mono text-base font-semibold tracking-wide text-foreground">
                {preview.symbol}
                <span className="text-muted-foreground">/USD</span>
              </h2>
              <StatusBadge status={asset.status} />
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {preview.name} · {preview.category}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 sm:justify-end">
          <div className="text-left sm:text-right">
            <p className="hud-label !text-[9px]">Last price</p>
            <p className="tabular mt-1 font-mono text-xl font-bold leading-none text-foreground">
              {formatPrice(asset.price)}
            </p>
          </div>
          <div>
            <p className="hud-label !text-[9px] sm:text-right">24h change</p>
            <p
              className={cn(
                "tabular mt-1 inline-flex items-center gap-1 font-mono text-sm font-semibold",
                trendTextClass(asset.change24h),
              )}
            >
              {changePositive ? (
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              )}
              {formatPercent(asset.change24h)}
            </p>
          </div>
          <dl className="hidden gap-5 sm:flex">
            <div>
              <dt className="hud-label !text-[9px]">24h high</dt>
              <dd className="tabular mt-1 font-mono text-xs text-foreground">{formatPrice(asset.high24h)}</dd>
            </div>
            <div>
              <dt className="hud-label !text-[9px]">24h low</dt>
              <dd className="tabular mt-1 font-mono text-xs text-foreground">{formatPrice(asset.low24h)}</dd>
            </div>
          </dl>
        </div>
      </GlassPanel>

      <div className="flex min-w-0 flex-col gap-4 xl:grid xl:grid-cols-12 xl:items-start">
        <div className="contents xl:col-span-7 xl:flex xl:flex-col xl:gap-4">
          {/* Chart */}
          <div className="order-1 min-w-0">
          <AssetPriceChart
            data={chartLoading ? undefined : assetData?.series}
            symbol={symbol}
            range={range}
            onRangeChange={setRange}
            isLoading={chartLoading}
            error={chartError}
            onRetry={() => void assetQuery.refetch()}
            className="h-full"
          />
          </div>

          {/* Order log */}
          <div className="order-4 min-w-0">
            <OrdersPanel
              orders={orders}
              isLoading={ordersQuery.isLoading}
              error={ordersQuery.isError ? (ordersQuery.error instanceof Error ? ordersQuery.error : new Error("The order log did not respond.")) : null}
              onRetry={() => void ordersQuery.refetch()}
            />
          </div>
        </div>

        <div className="contents xl:col-span-5 xl:flex xl:flex-col xl:gap-4">
          {/* Order ticket */}
          <div className="order-2 min-w-0">
          <GlassPanel corners className="relative overflow-hidden rounded-3xl p-4 sm:p-5">
            <span
              className={cn(
                "pointer-events-none absolute -right-12 -top-14 h-36 w-36 rounded-full blur-3xl",
                side === "buy" ? "bg-success/15" : "bg-danger/15",
              )}
              aria-hidden="true"
            />
            <div className="relative">
              <SectionHeading
                icon={ArrowLeftRight}
                eyebrow="Order ticket"
                title={`${side === "buy" ? "Buy" : "Sell"} ${symbol}`}
                subtitle="Simulated execution with demo funds"
                action={<Pill tone="primary">0.10% fee</Pill>}
              />

              <form onSubmit={handleSubmit} noValidate className="mt-4 border-t border-border/45 pt-4">
                <div className="glass-inset grid grid-cols-2 gap-1 rounded-xl p-1" role="group" aria-label="Order side">
                  {(["buy", "sell"] as const).map((option) => {
                    const active = side === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => changeSide(option)}
                        aria-pressed={active}
                        disabled={submitting}
                        className={cn(
                          "h-11 rounded-lg text-xs font-bold uppercase tracking-wider transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-60",
                          active
                            ? option === "buy"
                              ? "bg-success/15 text-success shadow-[inset_0_0_0_1px_hsl(var(--success)/0.4)]"
                              : "bg-danger/15 text-danger shadow-[inset_0_0_0_1px_hsl(var(--danger)/0.4)]"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {option === "buy" ? "Buy" : "Sell"}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <p className="hud-label mb-1.5">Order type</p>
                  <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Order type">
                    {(["market", "limit", "stop"] as const).map((option) => {
                      const active = orderType === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => changeType(option)}
                          aria-pressed={active}
                          disabled={submitting}
                          className={cn(
                            "h-11 rounded-xl border text-[11px] font-semibold capitalize transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-60 sm:h-9",
                            active
                              ? "border-primary/45 bg-primary/12 text-primary"
                              : "border-border/70 bg-foreground/[0.03] text-muted-foreground hover:border-border hover:text-foreground",
                          )}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor="order-amount" className="text-xs font-medium text-muted-foreground">
                      Amount
                    </label>
                    <span className="tabular font-mono text-[10px] text-muted-foreground">
                      {balanceReady ? (
                        side === "buy" ? (
                          <>Available {formatCurrency(availableCash, 2)} USDC</>
                        ) : (
                          <>Available {formatTokenAmount(baseBalance)} {symbol}</>
                        )
                      ) : (
                        "Loading balance…"
                      )}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="order-amount"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      value={amount}
                      onChange={(event) => {
                        setAmount(event.target.value);
                        setFormError(null);
                      }}
                      placeholder="0.00"
                      disabled={submitting}
                      className="glass-inset h-12 w-full rounded-xl pl-3 pr-[4.5rem] font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-60"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold text-muted-foreground">
                      {symbol}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label="Size order by percent of balance">
                    {[25, 50, 75, 100].map((percent) => (
                      <button
                        key={percent}
                        type="button"
                        onClick={() => applyPercent(percent / 100)}
                        disabled={!balanceReady || submitting}
                        aria-label={`Use ${percent}% of available balance`}
                        className="h-11 rounded-lg border border-border/70 bg-foreground/[0.03] font-mono text-[10px] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-45 sm:h-9"
                      >
                        {percent}%
                      </button>
                    ))}
                  </div>
                </div>

                {orderType !== "market" ? (
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="order-price" className="text-xs font-medium text-muted-foreground">
                        {orderType === "limit" ? "Limit price" : "Stop price"}
                      </label>
                      <button
                        type="button"
                        onClick={() => setLimitPrice(String(asset.price))}
                        disabled={submitting}
                        className="rounded-md px-1.5 py-0.5 font-mono text-[10px] text-primary transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-50"
                      >
                        Use market · {formatPrice(asset.price)}
                      </button>
                    </div>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs text-muted-foreground">
                        $
                      </span>
                      <input
                        id="order-price"
                        type="number"
                        inputMode="decimal"
                        step="any"
                        min="0"
                        value={limitPrice}
                        onChange={(event) => {
                          setLimitPrice(event.target.value);
                          setFormError(null);
                        }}
                        placeholder="0.00"
                        disabled={submitting}
                        className="glass-inset h-12 w-full rounded-xl pl-7 pr-3 font-mono text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25 disabled:opacity-60"
                      />
                    </div>
                  </div>
                ) : null}

                <dl className="mt-4 space-y-2 border-t border-border/45 pt-4 text-xs">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">Order value</dt>
                    <dd className="tabular font-mono text-foreground">{formatCurrency(orderValue, 2)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-muted-foreground">
                      Est. fee <span className="font-mono text-[10px]">(0.10%)</span>
                    </dt>
                    <dd className="tabular font-mono text-foreground">{formatCurrency(fee, 2)}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border/45 pt-2">
                    <dt className="font-semibold text-foreground">
                      {side === "buy" ? "Total cost" : "Net proceeds"}
                    </dt>
                    <dd className="tabular font-mono text-sm font-bold text-foreground">
                      {formatCurrency(side === "buy" ? totalCost : Math.max(0, netProceeds), 2)}
                    </dd>
                  </div>
                </dl>

                {formError ? (
                  <p
                    role="alert"
                    className="mt-3 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-xs leading-5 text-danger"
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {formError}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting || !balanceReady}
                  className={cn(
                    "mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
                    side === "buy"
                      ? "bg-success text-[#04140d] shadow-[0_0_28px_-8px_hsl(var(--success))] hover:brightness-110"
                      : "bg-danger text-white shadow-[0_0_28px_-8px_hsl(var(--danger))] hover:brightness-110",
                  )}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Routing order…
                    </>
                  ) : !balanceReady ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Loading balance…
                    </>
                  ) : (
                    <>
                      {side === "buy" ? "Buy" : "Sell"} {symbol}
                      {validAmount && validPrice ? (
                        <span className="font-mono text-xs font-semibold opacity-80">
                          · {formatCurrency(side === "buy" ? totalCost : Math.max(0, netProceeds), 2)}
                        </span>
                      ) : null}
                    </>
                  )}
                </button>

                <p className="mt-3 text-center text-[10px] leading-4 text-muted-foreground/75">
                  Demo orders are simulated and stay in this browser session. Not investment advice.
                </p>
              </form>
            </div>
          </GlassPanel>
        </div>

          {/* Order book */}
          <div className="order-3 min-w-0">
          <OrderBookPanel
            orderBook={assetData?.orderBook}
            price={asset.price}
            isLoading={!assetData && assetQuery.isFetching}
            className="h-full"
          />
        </div>

        </div>
      </div>
    </div>
  );
}
