"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useReactTable,
  type ColumnDef,
  type ExpandedState,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  CandlestickChart,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Download,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  SearchX,
  SlidersHorizontal,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionHeading } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { Sparkline } from "@/components/ui/Sparkline";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { EmptyState } from "@/components/ui/EmptyState";
import { TableSkeleton } from "@/components/ui/Skeletons";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CreateInstrumentDialog, EditInstrumentDialog } from "@/components/dashboard/InstrumentDialogs";
import { useUI } from "@/components/providers";
import { useClickOutside } from "@/hooks/use-click-outside";
import { deleteMarketRows, fetchMarketRows } from "@/lib/api/dashboard";
import type { AssetCategory, AssetStatus, MarketRow } from "@/lib/types";
import {
  cn,
  downloadCsv,
  formatCompact,
  formatCompactCurrency,
  formatDateTime,
  formatNumber,
  formatPercent,
  formatPrice,
  trendTextClass,
} from "@/lib/utils";

const PAGE_SIZE_OPTIONS = [10, 25, 50];
const STATUS_OPTIONS: { value: AssetStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "live", label: "Live" },
  { value: "volatile", label: "Volatile" },
  { value: "new", label: "New" },
  { value: "paused", label: "Paused" },
];
const CATEGORY_OPTIONS: { value: AssetCategory | "all"; label: string }[] = [
  { value: "all", label: "All sectors" },
  { value: "Layer 1", label: "Layer 1" },
  { value: "Layer 2", label: "Layer 2" },
  { value: "DeFi", label: "DeFi" },
  { value: "AI", label: "AI" },
  { value: "Meme", label: "Meme" },
  { value: "Infrastructure", label: "Infrastructure" },
  { value: "RWA", label: "RWA" },
  { value: "Gaming", label: "Gaming" },
];
const HIDEABLE_COLUMNS: { id: string; label: string }[] = [
  { id: "price", label: "Price" },
  { id: "change24h", label: "24h change" },
  { id: "sparkline", label: "7-day trend" },
  { id: "marketCap", label: "Market cap" },
  { id: "volume24h", label: "24h volume" },
  { id: "status", label: "Status" },
  { id: "updatedAt", label: "Last updated" },
];
const NUMERIC_COLUMNS = new Set(["price", "change24h", "marketCap", "volume24h"]);
const COLUMN_LABELS: Record<string, string> = {
  symbol: "Instrument",
  price: "Price",
  change24h: "24h",
  sparkline: "7d trend",
  marketCap: "Market cap",
  volume24h: "Volume 24h",
  status: "Status",
  updatedAt: "Updated",
};

// ---------------------------------------------------------------------------
// Small building blocks
// ---------------------------------------------------------------------------
function SelectionCheckbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  className,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate && !checked;
  }, [indeterminate, checked]);

  return (
    <label
      className={cn(
        "inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-foreground/[0.06]",
        className,
      )}
    >
      <input
        ref={ref}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
        className="h-4 w-4 cursor-pointer rounded border-border accent-primary"
      />
    </label>
  );
}

function SortButton({
  columnId,
  sorted,
  onClick,
}: {
  columnId: string;
  sorted: false | "asc" | "desc";
  onClick?: (event: unknown) => void;
}) {
  const numeric = NUMERIC_COLUMNS.has(columnId);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Sort by ${COLUMN_LABELS[columnId] ?? columnId}`}
      className={cn(
        "group/sort inline-flex items-center gap-1.5 rounded-md py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
        numeric && "w-full justify-end",
      )}
    >
      {COLUMN_LABELS[columnId] ?? columnId}
      {sorted === "asc" ? (
        <ArrowUp className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
      ) : sorted === "desc" ? (
        <ArrowDown className="h-3 w-3 shrink-0 text-primary" aria-hidden="true" />
      ) : (
        <ChevronsUpDown
          className="h-3 w-3 shrink-0 opacity-40 transition-opacity group-hover/sort:opacity-80"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

function ExpandedInstrumentDetail({
  row,
  onEdit,
}: {
  row: MarketRow;
  onEdit: (row: MarketRow) => void;
}) {
  const positive = row.change7d >= 0;
  const stats: [string, string][] = [
    ["24h high", formatPrice(row.high24h)],
    ["24h low", formatPrice(row.low24h)],
    ["Circulating supply", formatCompact(row.circulatingSupply)],
    ["Sector", row.category],
    ["Market rank", `#${row.rank}`],
    ["Last update", formatDateTime(row.updatedAt)],
  ];
  return (
    <div className="grid gap-4 rounded-2xl border border-border/50 bg-background/35 p-4 lg:grid-cols-[1.25fr_1fr_0.9fr]">
      <div className="min-w-0">
        <p className="hud-label mb-1.5">Instrument brief</p>
        <p className="text-xs leading-6 text-muted-foreground">{row.description}</p>
        {row.note ? (
          <div className="mt-3 rounded-xl border border-primary/25 bg-primary/[0.06] p-3">
            <p className="hud-label mb-1 !text-primary/85">Watchlist note</p>
            <p className="text-xs leading-5 text-foreground">{row.note}</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onEdit(row)}
            className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            Add a watchlist note
          </button>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        {stats.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="hud-label !text-[9px]">{label}</dt>
            <dd className="tabular mt-1 truncate font-mono text-xs font-medium text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className="hud-label">7-day trend</p>
          <span className={cn("font-mono text-[11px] font-semibold", trendTextClass(row.change7d))}>
            {formatPercent(row.change7d)}
          </span>
        </div>
        <div className="mt-2 h-16 w-full rounded-xl border border-border/50 bg-foreground/[0.025] p-2">
          <Sparkline
            data={row.sparkline}
            color={positive ? "hsl(var(--success))" : "hsl(var(--danger))"}
            height={48}
            width={200}
            ariaLabel={`7-day price trend for ${row.symbol}`}
            className="h-full"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href={`/markets/${row.symbol}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-primary/35 bg-primary/10 px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            Open market
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => onEdit(row)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/70 bg-foreground/[0.03] px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            Edit
          </button>
        </div>
      </div>
    </div>
  );
}

function getPageItems(current: number, total: number): (number | "ellipsis-start" | "ellipsis-end")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const items: (number | "ellipsis-start" | "ellipsis-end")[] = [1];
  if (current > 4) items.push("ellipsis-start");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let page = start; page <= end; page += 1) items.push(page);
  if (current < total - 3) items.push("ellipsis-end");
  items.push(total);
  return items;
}

// ---------------------------------------------------------------------------
// Market instruments table
// ---------------------------------------------------------------------------
export function DataTableSection() {
  const { toast } = useUI();
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<AssetStatus | "all">("all");
  const [category, setCategory] = useState<AssetCategory | "all">("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sorting, setSorting] = useState<SortingState>([{ id: "rank", desc: false }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({ updatedAt: false });
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editRow, setEditRow] = useState<MarketRow | null>(null);
  const [deleteIds, setDeleteIds] = useState<string[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const columnsPopoverRef = useRef<HTMLDivElement>(null);
  useClickOutside(columnsPopoverRef, () => setColumnsOpen(false), columnsOpen);

  // Debounce search so we only hit the API once typing settles.
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 280);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, category, favoritesOnly, pageSize]);

  const sortBy = sorting[0]?.id && sorting[0].id !== "rank" ? sorting[0].id : "rank";
  const sortDir = sorting[0]?.desc ? "desc" : "asc";
  const sortKey = sorting.map((item) => `${item.id}:${item.desc}`).join(",");

  // Selection and expansion are page-scoped, so bulk actions always match what is on screen.
  useEffect(() => {
    setRowSelection({});
    setExpanded({});
  }, [page, pageSize, debouncedSearch, status, category, favoritesOnly, sortKey]);

  const query = useQuery({
    queryKey: [
      "market-rows",
      { page, pageSize, search: debouncedSearch, status, category, sortBy, sortDir, favoritesOnly },
    ],
    queryFn: () =>
      fetchMarketRows({
        page,
        pageSize,
        search: debouncedSearch,
        status,
        category,
        sortBy,
        sortDir,
        favoritesOnly,
      }),
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });

  const data = query.data;
  const rows = useMemo(() => data?.rows ?? [], [data]);
  const pageCount = data?.pageCount ?? 1;
  const totalInstruments = data?.total ?? 0;
  const filteredTotal = data?.filteredTotal ?? 0;

  // If a deletion or filter change clamps the requested page, follow the server's answer.
  useEffect(() => {
    if (data && !query.isPlaceholderData && data.page !== page) {
      setPage(data.page);
    }
  }, [data, query.isPlaceholderData, page]);

  const handleEdit = useCallback((row: MarketRow) => setEditRow(row), []);
  const handleDeleteRequest = useCallback((ids: string[]) => {
    setDeleteIds(ids);
    setDeleteOpen(true);
  }, []);

  const columns = useMemo<ColumnDef<MarketRow>[]>(
    () => [
      {
        id: "select",
        enableSorting: false,
        enableHiding: false,
        header: ({ table }) => (
          <SelectionCheckbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onChange={(checked) => table.toggleAllPageRowsSelected(checked)}
            label="Select all instruments on this page"
            className="-ml-2"
          />
        ),
        cell: ({ row }) => (
          <SelectionCheckbox
            checked={row.getIsSelected()}
            onChange={(checked) => row.toggleSelected(checked)}
            label={`Select ${row.original.symbol}`}
            className="-ml-2"
          />
        ),
      },
      {
        id: "symbol",
        accessorKey: "symbol",
        enableHiding: false,
        header: ({ column }) => (
          <SortButton
            columnId="symbol"
            sorted={column.getIsSorted()}
            onClick={column.getToggleSortingHandler()}
          />
        ),
        cell: ({ row }) => {
          const asset = row.original;
          return (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => row.toggleExpanded()}
                aria-label={`${row.getIsExpanded() ? "Hide" : "Show"} details for ${asset.symbol}`}
                aria-expanded={row.getIsExpanded()}
                className="-ml-1.5 flex h-9 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground/75 transition-colors hover:bg-foreground/[0.06] hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform duration-200", row.getIsExpanded() && "rotate-180")}
                  aria-hidden="true"
                />
              </button>
              <CoinIcon symbol={asset.symbol} color={asset.color} size="sm" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/markets/${asset.symbol}`}
                    className="font-mono text-[13px] font-semibold tracking-wide text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:text-primary"
                  >
                    {asset.symbol}
                    <span className="font-normal text-muted-foreground">/USD</span>
                  </Link>
                  {asset.favorite ? (
                    <Star className="h-3 w-3 fill-warning text-warning" aria-label="On watchlist" />
                  ) : null}
                </div>
                <p className="mt-0.5 max-w-[150px] truncate text-[11px] text-muted-foreground">
                  {asset.name}
                  {asset.note ? <span className="ml-1 text-primary/80">· note</span> : null}
                </p>
              </div>
            </div>
          );
        },
      },
      {
        id: "price",
        accessorKey: "price",
        sortDescFirst: true,
        header: ({ column }) => (
          <SortButton columnId="price" sorted={column.getIsSorted()} onClick={column.getToggleSortingHandler()} />
        ),
        cell: ({ getValue }) => (
          <span className="tabular whitespace-nowrap font-mono text-[13px] font-medium text-foreground">
            {formatPrice(getValue<number>())}
          </span>
        ),
      },
      {
        id: "change24h",
        accessorKey: "change24h",
        sortDescFirst: true,
        header: ({ column }) => (
          <SortButton
            columnId="change24h"
            sorted={column.getIsSorted()}
            onClick={column.getToggleSortingHandler()}
          />
        ),
        cell: ({ getValue }) => {
          const value = getValue<number>();
          return (
            <span
              className={cn(
                "tabular inline-flex items-center justify-end gap-1 whitespace-nowrap font-mono text-xs font-semibold",
                trendTextClass(value),
              )}
            >
              {value >= 0 ? (
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {formatPercent(value)}
            </span>
          );
        },
      },
      {
        id: "sparkline",
        enableSorting: false,
        header: () => <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">7d trend</span>,
        cell: ({ row }) => (
          <div className="h-9 w-[92px]">
            <Sparkline
              data={row.original.sparkline}
              color={row.original.change7d >= 0 ? "hsl(var(--success))" : "hsl(var(--danger))"}
              width={92}
              height={36}
              className="h-9"
              ariaLabel={`7-day trend for ${row.original.symbol}`}
            />
          </div>
        ),
      },
      {
        id: "marketCap",
        accessorKey: "marketCap",
        sortDescFirst: true,
        header: ({ column }) => (
          <SortButton
            columnId="marketCap"
            sorted={column.getIsSorted()}
            onClick={column.getToggleSortingHandler()}
          />
        ),
        cell: ({ getValue }) => (
          <span className="tabular whitespace-nowrap font-mono text-xs text-muted-foreground">
            {formatCompactCurrency(getValue<number>())}
          </span>
        ),
      },
      {
        id: "volume24h",
        accessorKey: "volume24h",
        sortDescFirst: true,
        header: ({ column }) => (
          <SortButton
            columnId="volume24h"
            sorted={column.getIsSorted()}
            onClick={column.getToggleSortingHandler()}
          />
        ),
        cell: ({ getValue }) => (
          <span className="tabular whitespace-nowrap font-mono text-xs text-muted-foreground">
            {formatCompactCurrency(getValue<number>())}
          </span>
        ),
      },
      {
        id: "status",
        accessorKey: "status",
        header: ({ column }) => (
          <SortButton columnId="status" sorted={column.getIsSorted()} onClick={column.getToggleSortingHandler()} />
        ),
        cell: ({ getValue }) => <StatusBadge status={getValue<string>()} />,
      },
      {
        id: "updatedAt",
        accessorKey: "updatedAt",
        sortDescFirst: true,
        header: ({ column }) => (
          <SortButton
            columnId="updatedAt"
            sorted={column.getIsSorted()}
            onClick={column.getToggleSortingHandler()}
          />
        ),
        cell: ({ getValue }) => (
          <RelativeTime
            timestamp={getValue<number>()}
            tooltip={false}
            className="text-[11px] text-muted-foreground"
          />
        ),
      },
      {
        id: "actions",
        enableSorting: false,
        enableHiding: false,
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const asset = row.original;
          return (
            <div className="flex items-center justify-end gap-0.5">
              <button
                type="button"
                onClick={() => handleEdit(asset)}
                aria-label={`Edit ${asset.symbol}`}
                title="Edit status and note"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleDeleteRequest([asset.id])}
                aria-label={`Remove ${asset.symbol} from this view`}
                title="Remove from view"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        },
      },
    ],
    [handleDeleteRequest, handleEdit],
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: {
      sorting,
      rowSelection,
      columnVisibility,
      expanded,
    },
    getRowId: (row) => row.id,
    enableRowSelection: true,
    enableMultiSort: false,
    manualSorting: true,
    manualPagination: true,
    manualFiltering: true,
    pageCount,
    onSortingChange: (updater) => {
      setSorting((previous) => (typeof updater === "function" ? updater(previous) : updater));
      setPage(1);
    },
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    onExpandedChange: setExpanded,
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
  });

  const tableRows = table.getRowModel().rows;
  const selectedRows = rows.filter((row) => rowSelection[row.id]);
  const selectedCount = selectedRows.length;
  const hasActiveFilters = Boolean(
    searchInput.trim() || status !== "all" || category !== "all" || favoritesOnly,
  );

  const clearFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatus("all");
    setCategory("all");
    setFavoritesOnly(false);
    setPage(1);
  };

  const exportRows = (targetRows: MarketRow[], label: string) => {
    if (targetRows.length === 0) {
      toast({
        title: "Nothing to export",
        description: "Adjust your filters or select at least one instrument first.",
        variant: "warning",
      });
      return;
    }
    downloadCsv(
      `nexus-${label}-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Ticker", "Name", "Sector", "Price (USD)", "24h %", "7d %", "Market cap (USD)", "Volume 24h (USD)", "Status", "Updated"],
      targetRows.map((row) => [
        row.symbol,
        row.name,
        row.category,
        row.price,
        row.change24h,
        row.change7d,
        row.marketCap,
        row.volume24h,
        row.status,
        formatDateTime(row.updatedAt),
      ]),
    );
    toast({
      title: "Export complete",
      description: `${formatNumber(targetRows.length, 0)} instrument${targetRows.length === 1 ? "" : "s"} saved as CSV.`,
      variant: "success",
    });
  };

  const handleCreated = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setStatus("all");
    setCategory("all");
    setFavoritesOnly(false);
    setSorting([{ id: "updatedAt", desc: true }]);
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (deleteIds.length === 0) return;
    setDeleting(true);
    try {
      const result = await deleteMarketRows(deleteIds);
      toast({
        title: `${result.deleted} instrument${result.deleted === 1 ? "" : "s"} removed`,
        description: "Hidden from this demo session. Reload the page to restore the full market.",
        variant: "success",
      });
      setDeleteOpen(false);
      setDeleteIds([]);
      await queryClient.invalidateQueries({ queryKey: ["market-rows"] });
      void queryClient.invalidateQueries({ queryKey: ["markets-overview"] });
    } catch (cause) {
      toast({
        title: "Remove failed",
        description: cause instanceof Error ? cause.message : "Could not remove the selected instruments.",
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const deleteTarget = deleteIds.length === 1 ? rows.find((row) => row.id === deleteIds[0]) : undefined;
  const rangeStart = filteredTotal === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(rangeStart + rows.length - 1, filteredTotal);

  const actionButtons = (
    <>
      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/12 px-3.5 text-xs font-semibold text-primary transition-all hover:bg-primary/20 hover:shadow-glow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        Add
      </button>

      <div ref={columnsPopoverRef} className="relative">
        <button
          type="button"
          onClick={() => setColumnsOpen((previous) => !previous)}
          aria-label="Choose visible columns"
          aria-haspopup="dialog"
          aria-expanded={columnsOpen}
          className={cn(
            "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9 sm:min-w-0",
            columnsOpen
              ? "border-primary/40 bg-primary/10 text-primary"
              : "border-border/70 bg-foreground/[0.03] text-muted-foreground hover:text-foreground",
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Columns</span>
        </button>
        <AnimatePresence>
          {columnsOpen ? (
            <motion.div
              role="dialog"
              aria-label="Visible columns"
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="glass-raised absolute right-0 top-[calc(100%+8px)] z-40 w-[220px] origin-top-right rounded-2xl p-2"
            >
              <p className="hud-label px-2.5 pb-2 pt-1.5">Show columns</p>
              <div className="space-y-0.5">
                {HIDEABLE_COLUMNS.map((column) => {
                  const tableColumn = table.getColumn(column.id);
                  const visible = tableColumn?.getIsVisible() ?? true;
                  return (
                    <button
                      key={column.id}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={visible}
                      onClick={() => tableColumn?.toggleVisibility()}
                      className="flex min-h-[40px] w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-foreground/[0.055] focus-visible:outline-none focus-visible:bg-foreground/[0.06]"
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                          visible
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-transparent text-transparent",
                        )}
                        aria-hidden="true"
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      {column.label}
                    </button>
                  );
                })}
              </div>
              <div className="mt-1.5 border-t border-border/60 px-1 pt-2">
                <button
                  type="button"
                  onClick={() => setColumnVisibility({ updatedAt: false })}
                  className="min-h-[36px] w-full rounded-lg px-2 text-left text-[11px] font-medium text-primary transition-colors hover:bg-primary/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  Reset to defaults
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => exportRows(selectedCount > 0 ? selectedRows : rows, selectedCount > 0 ? "selected-instruments" : "market-instruments")}
        aria-label="Export table data as CSV"
        className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-border/70 bg-foreground/[0.03] px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9 sm:min-w-0"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Export</span>
      </button>
    </>
  );

  return (
    <GlassPanel className="min-w-0 p-4 sm:p-5" hover>
      <SectionHeading
        icon={CandlestickChart}
        eyebrow="Market scanner"
        title="Market instruments"
        subtitle={
          data
            ? `${formatNumber(filteredTotal, 0)} matches across ${formatNumber(totalInstruments, 0)} instruments · server-paginated`
            : "Server-paginated scan across 10,000 instruments"
        }
        action={actionButtons}
      />

      {/* Search and filters */}
      <div className="mt-4 flex flex-col gap-2.5 border-t border-border/45 pt-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="relative w-full sm:w-[230px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search ticker, name or sector…"
                aria-label="Search instruments"
                className="glass-inset h-11 w-full rounded-xl pl-9 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
              {searchInput ? (
                <button
                  type="button"
                  onClick={() => setSearchInput("")}
                  aria-label="Clear search"
                  className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as AssetStatus | "all")}
              aria-label="Filter by market status"
              className="glass-inset h-11 w-full rounded-xl px-3 text-xs font-medium text-foreground focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25 sm:w-[132px]"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={(event) => setCategory(event.target.value as AssetCategory | "all")}
              aria-label="Filter by sector"
              className="glass-inset h-11 w-full rounded-xl px-3 text-xs font-medium text-foreground focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25 sm:w-[132px]"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setFavoritesOnly((previous) => !previous)}
              aria-pressed={favoritesOnly}
              className={cn(
                "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                favoritesOnly
                  ? "border-warning/45 bg-warning/10 text-warning"
                  : "border-border/70 bg-foreground/[0.03] text-muted-foreground hover:text-foreground",
              )}
            >
              <Star className={cn("h-3.5 w-3.5", favoritesOnly && "fill-warning")} aria-hidden="true" />
              Watchlist
            </button>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 lg:justify-end">
            {query.isFetching && !query.isLoading ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-primary">
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                Syncing
              </span>
            ) : null}
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-primary transition-colors hover:bg-primary/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Clear filters
              </button>
            ) : (
              <span className="hidden font-mono text-[10px] uppercase tracking-wider text-muted-foreground/65 xl:inline">
                {filteredTotal > 0 ? `${formatNumber(rangeStart, 0)}–${formatNumber(rangeEnd, 0)} shown` : "No rows"}
              </span>
            )}
          </div>
        </div>

        {/* Bulk action toolbar */}
        <AnimatePresence initial={false}>
          {selectedCount > 0 ? (
            <motion.div
              key="bulk-bar"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/30 bg-primary/[0.075] px-3 py-2">
                <div className="flex items-center gap-2 text-xs">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span className="font-semibold text-foreground">
                    {selectedCount} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setRowSelection({})}
                    className="inline-flex h-9 items-center rounded-lg px-2 text-[11px] font-medium text-muted-foreground underline-offset-2 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => exportRows(selectedRows, "selected-instruments")}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border/70 bg-background/40 px-3 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Export selected
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRequest(selectedRows.map((row) => row.id))}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-danger/35 bg-danger/10 px-3 text-xs font-medium text-danger transition-colors hover:bg-danger/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/60 sm:h-9"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Table body */}
      <div className="mt-3 min-w-0">
        {query.isLoading ? (
          <div className="pt-1">
            <TableSkeleton rows={pageSize > 10 ? 8 : 6} />
          </div>
        ) : query.isError ? (
          <EmptyState
            icon={RefreshCw}
            title="The market scan did not load"
            description={query.error instanceof Error ? query.error.message : "The data service did not respond. Try again."}
            action={
              <button
                type="button"
                onClick={() => void query.refetch()}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </button>
            }
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title={hasActiveFilters ? "No instruments match these filters" : "No instruments to show"}
            description={
              hasActiveFilters
                ? "Try a different ticker, widen the sector filter, or clear all filters to see the full market."
                : "Add a custom instrument to start building your scan."
            }
            action={
              hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-primary/35 bg-primary/10 px-4 text-xs font-semibold text-primary transition-colors hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add instrument
                </button>
              )
            }
          />
        ) : (
          <>
            {/* Desktop / tablet table */}
            <div
              className={cn(
                "hidden overflow-x-auto rounded-2xl border border-border/55 bg-background/25 md:block",
                query.isFetching && query.isPlaceholderData && "opacity-60",
              )}
            >
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id} className="border-b border-border/55 bg-foreground/[0.028]">
                      {headerGroup.headers.map((header) => {
                        const sorted = header.column.getIsSorted();
                        const numeric = NUMERIC_COLUMNS.has(header.column.id);
                        return (
                          <th
                            key={header.id}
                            scope="col"
                            aria-sort={
                              header.column.getCanSort()
                                ? sorted === "asc"
                                  ? "ascending"
                                  : sorted === "desc"
                                    ? "descending"
                                    : "none"
                                : undefined
                            }
                            className={cn(
                              "whitespace-nowrap px-2 py-2.5 text-left align-middle",
                              numeric && "text-right",
                              header.column.id === "select" && "w-11 pl-3",
                              header.column.id === "actions" && "w-[84px] pr-3",
                            )}
                          >
                            {header.isPlaceholder
                              ? null
                              : flexRender(header.column.columnDef.header, header.getContext())}
                          </th>
                        );
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {tableRows.map((row) => (
                    <Fragment key={row.id}>
                      <tr
                        className={cn(
                          "border-b border-border/40 transition-colors last:border-b-0 hover:bg-foreground/[0.032]",
                          row.getIsSelected() && "bg-primary/[0.06] hover:bg-primary/[0.075]",
                          row.getIsExpanded() && "border-b-transparent bg-primary/[0.035]",
                        )}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td
                            key={cell.id}
                            className={cn(
                              "px-2 py-2.5 align-middle",
                              NUMERIC_COLUMNS.has(cell.column.id) && "text-right",
                              cell.column.id === "select" && "pl-2",
                              cell.column.id === "actions" && "pr-2",
                            )}
                          >
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </td>
                        ))}
                      </tr>
                      {row.getIsExpanded() ? (
                        <tr className="border-b border-border/40 last:border-b-0">
                          <td colSpan={row.getVisibleCells().length} className="px-3 pb-3 pt-0">
                            <ExpandedInstrumentDetail row={row.original} onEdit={handleEdit} />
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className={cn("space-y-3 md:hidden", query.isFetching && query.isPlaceholderData && "opacity-60")}>
              {tableRows.map((row) => {
                const asset = row.original;
                const selected = row.getIsSelected();
                const isExpanded = row.getIsExpanded();
                const positive = asset.change24h >= 0;
                return (
                  <div
                    key={row.id}
                    className={cn(
                      "rounded-2xl border p-3.5 transition-colors",
                      selected
                        ? "border-primary/40 bg-primary/[0.06]"
                        : "border-border/60 bg-foreground/[0.025]",
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <SelectionCheckbox
                        checked={selected}
                        onChange={(checked) => row.toggleSelected(checked)}
                        label={`Select ${asset.symbol}`}
                        className="-ml-2 -mt-1"
                      />
                      <CoinIcon symbol={asset.symbol} color={asset.color} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <Link
                            href={`/markets/${asset.symbol}`}
                            className="inline-flex min-h-11 items-center font-mono text-sm font-semibold tracking-wide text-foreground focus-visible:outline-none focus-visible:text-primary"
                          >
                            {asset.symbol}
                            <span className="font-normal text-muted-foreground">/USD</span>
                          </Link>
                          <StatusBadge status={asset.status} />
                        </div>
                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {asset.name} · {asset.category}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="tabular font-mono text-sm font-semibold text-foreground">
                          {formatPrice(asset.price)}
                        </p>
                        <p
                          className={cn(
                            "tabular mt-1 inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold",
                            trendTextClass(asset.change24h),
                          )}
                        >
                          {positive ? (
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                          )}
                          {formatPercent(asset.change24h)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex items-end justify-between gap-3 pl-1">
                      <div className="min-w-0">
                        <p className="hud-label !text-[9px]">Market cap · 24h volume</p>
                        <p className="tabular mt-1 font-mono text-[11px] text-muted-foreground">
                          {formatCompactCurrency(asset.marketCap)} · {formatCompactCurrency(asset.volume24h)}
                        </p>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                          Updated <RelativeTime timestamp={asset.updatedAt} tooltip={false} />
                        </p>
                      </div>
                      <div className="h-10 w-28 shrink-0">
                        <Sparkline
                          data={asset.sparkline}
                          color={asset.change7d >= 0 ? "hsl(var(--success))" : "hsl(var(--danger))"}
                          width={112}
                          height={40}
                          className="h-10"
                          ariaLabel={`7-day trend for ${asset.symbol}`}
                        />
                      </div>
                    </div>

                    {asset.note ? (
                      <p className="mt-2.5 rounded-xl border border-primary/20 bg-primary/[0.05] px-2.5 py-2 text-[11px] leading-5 text-muted-foreground">
                        <span className="font-semibold text-primary">Note:</span> {asset.note}
                      </p>
                    ) : null}

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/45 pt-2">
                      <button
                        type="button"
                        onClick={() => row.toggleExpanded()}
                        aria-expanded={isExpanded}
                        className="inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-primary transition-colors hover:bg-primary/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                      >
                        <ChevronDown
                          className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-180")}
                          aria-hidden="true"
                        />
                        {isExpanded ? "Hide details" : "View details"}
                      </button>
                      <div className="flex items-center gap-0.5">
                        <Link
                          href={`/markets/${asset.symbol}`}
                          aria-label={`Open ${asset.symbol} market`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleEdit(asset)}
                          aria-label={`Edit ${asset.symbol}`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRequest([asset.id])}
                          aria-label={`Remove ${asset.symbol} from this view`}
                          className="flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {isExpanded ? (
                      <div className="mt-2">
                        <ExpandedInstrumentDetail row={asset} onEdit={handleEdit} />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {data && !query.isLoading && !query.isError && filteredTotal > 0 ? (
        <div className="mt-4 flex flex-col gap-3 border-t border-border/50 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
            <span className="tabular font-mono text-[11px]">
              {formatNumber(rangeStart, 0)}–{formatNumber(rangeEnd, 0)} of{" "}
              {formatNumber(filteredTotal, 0)}
            </span>
            <span className="hidden h-4 w-px bg-border/70 sm:block" aria-hidden="true" />
            <label className="flex items-center gap-2">
              <span className="text-[11px]">Rows per page</span>
              <select
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
                aria-label="Rows per page"
                className="glass-inset h-11 rounded-lg px-2 font-mono text-[11px] text-foreground focus:border-primary/55 focus:outline-none focus:ring-2 focus:ring-primary/25 sm:h-9"
              >
                {PAGE_SIZE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <nav aria-label="Table pagination" className="flex items-center justify-between gap-1 sm:justify-end">
            <button
              type="button"
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              aria-label="Previous page"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-foreground/[0.03] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-35 sm:h-9 sm:w-9"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="hidden items-center gap-1 xs:flex sm:flex">
              {getPageItems(page, pageCount).map((item) =>
                typeof item === "number" ? (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPage(item)}
                    aria-label={`Go to page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    className={cn(
                      "tabular flex h-11 min-w-[42px] items-center justify-center rounded-xl px-2 font-mono text-[11px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-9 sm:min-w-[34px]",
                      item === page
                        ? "border border-primary/45 bg-primary/15 text-primary shadow-glow-sm"
                        : "border border-transparent text-muted-foreground hover:bg-foreground/[0.055] hover:text-foreground",
                    )}
                  >
                    {item}
                  </button>
                ) : (
                  <span
                    key={item}
                    className="flex h-11 w-6 items-center justify-center font-mono text-xs text-muted-foreground/60 sm:h-9"
                    aria-hidden="true"
                  >
                    …
                  </span>
                ),
              )}
            </div>
            <span className="px-2 font-mono text-[11px] text-muted-foreground sm:hidden">
              {page} / {pageCount}
            </span>

            <button
              type="button"
              onClick={() => setPage(Math.min(pageCount, page + 1))}
              disabled={page >= pageCount}
              aria-label="Next page"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-foreground/[0.03] text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-35 sm:h-9 sm:w-9"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      ) : null}

      {/* Dialogs */}
      <CreateInstrumentDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreated={handleCreated} />
      <EditInstrumentDialog
        open={editRow !== null}
        onClose={() => setEditRow(null)}
        row={editRow}
        onUpdated={() => setEditRow(null)}
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => {
          if (deleting) return;
          setDeleteOpen(false);
          setDeleteIds([]);
        }}
        onConfirm={handleConfirmDelete}
        title={
          deleteIds.length > 1
            ? `Remove ${deleteIds.length} instruments from this view?`
            : deleteTarget
              ? `Remove ${deleteTarget.symbol} from this view?`
              : "Remove instrument from this view?"
        }
        description={
          deleteIds.length > 1
            ? "These instruments will be hidden from the market scan and all counts for this demo session. Reload the page to restore the full market."
            : "This instrument will be hidden from the market scan and all counts for this demo session. Reload the page to restore the full market."
        }
        confirmLabel={deleting ? "Removing…" : deleteIds.length > 1 ? `Remove ${deleteIds.length}` : "Remove"}
        loading={deleting}
        destructive
      />
    </GlassPanel>
  );
}

