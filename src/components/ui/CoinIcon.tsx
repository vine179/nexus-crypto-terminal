import { cn } from "@/lib/utils";

const GLYPHS: Record<string, string> = {
  BTC: "₿",
  ETH: "Ξ",
  XRP: "✕",
  BNB: "◈",
  SOL: "◎",
  DOGE: "Ð",
  ADA: "₳",
  LINK: "⬡",
  DOT: "●",
  AVAX: "▲",
  SUI: "≋",
  NEAR: "N",
  APT: "A",
  ARB: "◢",
  OP: "O",
  INJ: "I",
  USDC: "$",
};

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-8 w-8 text-[11px]",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-lg",
  xl: "h-16 w-16 text-xl",
} as const;

interface CoinIconProps {
  symbol: string;
  color: string;
  size?: keyof typeof SIZES;
  className?: string;
}

/** Token mark rendered locally — no remote logo requests, crisp in both themes. */
export function CoinIcon({ symbol, color, size = "sm", className }: CoinIconProps) {
  const glyph = GLYPHS[symbol.toUpperCase()] ?? symbol.slice(0, 2).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full border font-mono font-bold leading-none",
        SIZES[size],
        className,
      )}
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 55%, transparent)`,
        background: `radial-gradient(circle at 30% 25%, color-mix(in srgb, ${color} 36%, transparent), color-mix(in srgb, ${color} 9%, transparent))`,
        boxShadow: `0 0 18px -6px ${color}`,
      }}
    >
      {glyph}
    </span>
  );
}
