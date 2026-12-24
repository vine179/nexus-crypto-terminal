"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Save } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { CoinIcon } from "@/components/ui/CoinIcon";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useUI } from "@/components/providers";
import { createMarketRow, updateMarketRow } from "@/lib/api/dashboard";
import type { AssetCategory, AssetStatus, MarketRow } from "@/lib/types";
import { cn, formatPrice } from "@/lib/utils";

const FIELD_CLASS =
  "glass-inset h-11 w-full rounded-xl px-3 text-sm text-foreground placeholder:text-muted-foreground/55 transition-shadow focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/25";

const LABEL_CLASS = "mb-1.5 block text-xs font-medium text-muted-foreground";

const CATEGORIES: AssetCategory[] = [
  "Layer 1",
  "Layer 2",
  "DeFi",
  "AI",
  "Meme",
  "Infrastructure",
  "RWA",
  "Gaming",
];

const STATUSES: { value: AssetStatus; label: string }[] = [
  { value: "live", label: "Live" },
  { value: "volatile", label: "Volatile" },
  { value: "new", label: "New" },
  { value: "paused", label: "Paused" },
];

function PrimaryButton({
  children,
  loading,
  form,
  type = "submit",
  onClick,
}: {
  children: React.ReactNode;
  loading?: boolean;
  form?: string;
  type?: "submit" | "button";
  onClick?: () => void;
}) {
  return (
    <button
      type={type}
      form={form}
      onClick={onClick}
      disabled={loading}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-[0_0_26px_-8px_hsl(var(--primary))] transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 sm:h-10"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

function SecondaryButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 items-center justify-center rounded-xl border border-border/80 bg-foreground/5 px-4 text-sm font-medium text-foreground transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 sm:h-10"
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------
interface CreateInstrumentDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (row: MarketRow) => void;
}

export function CreateInstrumentDialog({ open, onClose, onCreated }: CreateInstrumentDialogProps) {
  const { toast } = useUI();
  const queryClient = useQueryClient();
  const [symbol, setSymbol] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [change24h, setChange24h] = useState("0");
  const [category, setCategory] = useState<AssetCategory>("Layer 1");
  const [status, setStatus] = useState<AssetStatus>("live");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSymbol("");
    setName("");
    setPrice("");
    setChange24h("0");
    setCategory("Layer 1");
    setStatus("live");
    setNote("");
    setError(null);
  }, [open]);

  const mutation = useMutation({
    mutationFn: createMarketRow,
    onSuccess: (row) => {
      toast({
        title: `${row.symbol} added to the market scan`,
        description: `${row.name} is live in this demo session with status “${row.status}”.`,
        variant: "success",
      });
      void queryClient.invalidateQueries({ queryKey: ["market-rows"] });
      onCreated?.(row);
      onClose();
    },
    onError: (cause) => {
      const message = cause instanceof Error ? cause.message : "Could not add the instrument.";
      setError(message);
      toast({ title: "Instrument not added", description: message, variant: "error" });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const cleanSymbol = symbol.trim().toUpperCase();
    if (!/^[A-Z0-9]{2,8}$/.test(cleanSymbol)) {
      setError("Ticker must be 2–8 letters or numbers (for example, NOVA or AERO).");
      return;
    }
    if (name.trim().length < 2) {
      setError("Enter a display name with at least 2 characters.");
      return;
    }
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError("Price must be a number greater than 0.");
      return;
    }
    const parsedChange = Number(change24h || "0");
    if (!Number.isFinite(parsedChange) || parsedChange < -99 || parsedChange > 500) {
      setError("24h change must be between -99% and 500%.");
      return;
    }
    mutation.mutate({
      symbol: cleanSymbol,
      name,
      price: parsedPrice,
      change24h: parsedChange,
      category,
      status,
      note,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a custom instrument"
      description="Create a market row for this demo session. It will be searchable, sortable and fully editable."
      size="lg"
      footer={
        <>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton form="create-instrument-form" loading={mutation.isPending}>
            {!mutation.isPending ? <Plus className="h-4 w-4" aria-hidden="true" /> : null}
            Add instrument
          </PrimaryButton>
        </>
      }
    >
      <form id="create-instrument-form" onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="create-symbol" className={LABEL_CLASS}>
              Ticker
            </label>
            <input
              id="create-symbol"
              data-autofocus
              value={symbol}
              onChange={(event) => setSymbol(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8))}
              placeholder="NOVA"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={Boolean(error)}
              className={cn(FIELD_CLASS, "font-mono uppercase tracking-wider")}
            />
          </div>
          <div>
            <label htmlFor="create-name" className={LABEL_CLASS}>
              Display name
            </label>
            <input
              id="create-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nova Protocol"
              autoComplete="off"
              className={FIELD_CLASS}
            />
          </div>
          <div>
            <label htmlFor="create-price" className={LABEL_CLASS}>
              Last price (USD)
            </label>
            <input
              id="create-price"
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="12.50"
              className={cn(FIELD_CLASS, "font-mono tabular")}
            />
          </div>
          <div>
            <label htmlFor="create-change" className={LABEL_CLASS}>
              24h change (%)
            </label>
            <input
              id="create-change"
              type="number"
              inputMode="decimal"
              step="any"
              value={change24h}
              onChange={(event) => setChange24h(event.target.value)}
              placeholder="0.00"
              className={cn(FIELD_CLASS, "font-mono tabular")}
            />
          </div>
          <div>
            <label htmlFor="create-category" className={LABEL_CLASS}>
              Sector
            </label>
            <select
              id="create-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as AssetCategory)}
              className={FIELD_CLASS}
            >
              {CATEGORIES.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="create-status" className={LABEL_CLASS}>
              Market status
            </label>
            <select
              id="create-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as AssetStatus)}
              className={FIELD_CLASS}
            >
              {STATUSES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="create-note" className={LABEL_CLASS}>
              Watchlist note <span className="font-normal text-muted-foreground/65">(optional)</span>
            </label>
            <input
              id="create-note"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Why are you tracking this instrument?"
              maxLength={140}
              className={FIELD_CLASS}
            />
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-xs leading-5 text-danger"
          >
            {error}
          </p>
        ) : null}

        <p className="mt-4 text-[11px] leading-5 text-muted-foreground">
          Demo session only. Custom instruments use generated market-cap and volume estimates and reset on a page reload.
        </p>
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Edit
// ---------------------------------------------------------------------------
interface EditInstrumentDialogProps {
  open: boolean;
  onClose: () => void;
  row: MarketRow | null;
  onUpdated?: (row: MarketRow) => void;
}

export function EditInstrumentDialog({ open, onClose, row, onUpdated }: EditInstrumentDialogProps) {
  const { toast } = useUI();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [status, setStatus] = useState<AssetStatus>("live");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !row) return;
    setName(row.name);
    setStatus(row.status);
    setNote(row.note ?? "");
    setError(null);
  }, [open, row]);

  const mutation = useMutation({
    mutationFn: (patch: { name: string; status: AssetStatus; note: string }) => {
      if (!row) throw new Error("No instrument selected.");
      return updateMarketRow(row.id, { name: patch.name, status: patch.status, note: patch.note });
    },
    onSuccess: (updated) => {
      toast({
        title: `${updated.symbol} updated`,
        description: "Status and note saved for this demo session.",
        variant: "success",
      });
      void queryClient.invalidateQueries({ queryKey: ["market-rows"] });
      onUpdated?.(updated);
      onClose();
    },
    onError: (cause) => {
      const message = cause instanceof Error ? cause.message : "Could not save the instrument.";
      setError(message);
      toast({ title: "Changes not saved", description: message, variant: "error" });
    },
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError("Display name must contain at least 2 characters.");
      return;
    }
    mutation.mutate({ name: name.trim(), status, note: note.trim() });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={row ? `Edit ${row.symbol} · ${row.name}` : "Edit instrument"}
      description="Update the market status, display name or your watchlist note."
      size="md"
      footer={
        <>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton form="edit-instrument-form" loading={mutation.isPending}>
            {!mutation.isPending ? <Save className="h-4 w-4" aria-hidden="true" /> : null}
            Save changes
          </PrimaryButton>
        </>
      }
    >
      {row ? (
        <form id="edit-instrument-form" onSubmit={handleSubmit} noValidate>
          <div className="mb-5 flex items-center gap-3 rounded-2xl border border-border/60 bg-foreground/[0.03] p-3">
            <CoinIcon symbol={row.symbol} color={row.color} size="md" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-sm font-semibold tracking-wider text-foreground">
                {row.symbol}
                <span className="text-muted-foreground">/USD</span>
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatPrice(row.price)} · {row.category}
              </p>
            </div>
            <StatusBadge status={row.status} />
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="edit-name" className={LABEL_CLASS}>
                Display name
              </label>
              <input
                id="edit-name"
                data-autofocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={48}
                className={FIELD_CLASS}
              />
            </div>
            <div>
              <label htmlFor="edit-status" className={LABEL_CLASS}>
                Market status
              </label>
              <select
                id="edit-status"
                value={status}
                onChange={(event) => setStatus(event.target.value as AssetStatus)}
                className={FIELD_CLASS}
              >
                {STATUSES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="edit-note" className={LABEL_CLASS}>
                Watchlist note
              </label>
              <textarea
                id="edit-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                maxLength={140}
                placeholder="Add a thesis, alert level or reminder…"
                className="glass-inset w-full resize-none rounded-xl px-3 py-2.5 text-sm leading-6 text-foreground placeholder:text-muted-foreground/55 focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
              <p className="mt-1 text-right font-mono text-[10px] text-muted-foreground/70">
                {note.length}/140
              </p>
            </div>
          </div>

          {error ? (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2.5 text-xs leading-5 text-danger"
            >
              {error}
            </p>
          ) : null}
        </form>
      ) : null}
    </Modal>
  );
}
