import {
  Activity,
  ArrowLeftRight,
  CandlestickChart,
  LayoutDashboard,
  LineChart,
  Settings,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  badgeKey?: "activity";
  shortcut?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Main",
    items: [
      {
        href: "/dashboard",
        label: "Overview",
        description: "Portfolio command center and live market snapshot",
        icon: LayoutDashboard,
        shortcut: "G O",
      },
      {
        href: "/markets",
        label: "Markets",
        description: "Scan 10,000 instruments, gainers, losers and sector flow",
        icon: CandlestickChart,
        shortcut: "G M",
      },
      {
        href: "/portfolio",
        label: "Portfolio",
        description: "Holdings, allocation, P&L and risk exposure",
        icon: Wallet,
        shortcut: "G P",
      },
      {
        href: "/trade",
        label: "Trade",
        description: "Execute orders with the live chart, book and ticket",
        icon: ArrowLeftRight,
        shortcut: "G T",
      },
    ],
  },
  {
    label: "Intelligence",
    items: [
      {
        href: "/analytics",
        label: "Analytics",
        description: "Performance, risk ratios and strategy attribution",
        icon: LineChart,
        shortcut: "G A",
      },
      {
        href: "/activity",
        label: "Activity",
        description: "Alerts, fills, transfers and system events",
        icon: Activity,
        badgeKey: "activity",
        shortcut: "G L",
      },
    ],
  },
  {
    label: "System",
    items: [
      {
        href: "/settings",
        label: "Settings",
        description: "Profile, appearance, notifications and API access",
        icon: Settings,
        shortcut: "G S",
      },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export function isNavItemActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
