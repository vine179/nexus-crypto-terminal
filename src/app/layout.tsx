import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/orbitron";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { AppBackdrop } from "@/components/background/AppBackdrop";
import { ParticleBackground } from "@/components/background/ParticleBackground";

export const metadata: Metadata = {
  title: {
    default: "NEXUS · Crypto Trading Terminal",
    template: "%s · NEXUS",
  },
  description:
    "NEXUS is a futuristic crypto trading dashboard with live market scanning, portfolio analytics, order execution and risk monitoring.",
  applicationName: "NEXUS Terminal",
  keywords: ["crypto", "trading dashboard", "bitcoin", "portfolio", "markets", "analytics"],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#05060f",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className="dark"
      data-accent="cyan"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <AppProviders>
          <AppBackdrop />
          <ParticleBackground />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
