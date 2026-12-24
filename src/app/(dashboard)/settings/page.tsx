import type { Metadata } from "next";
import { SettingsPageView } from "@/components/settings/SettingsPage";

export const metadata: Metadata = {
  title: "Settings — Profile, Appearance & API Access",
  description:
    "Tune your NEXUS terminal: operator profile, dark and light appearance themes, accent signals, alert routing, API keys and security sessions.",
};

export default function SettingsPage() {
  return <SettingsPageView />;
}
