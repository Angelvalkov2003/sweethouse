import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const settings = await getSettings();
  const pages: { path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    ...(settings.menu_enabled ? [{ path: "/menu", priority: 0.9, freq: "weekly" as const }] : []),
    { path: "/torti-po-poruchka", priority: 0.9, freq: "monthly" },
    { path: "/deserti", priority: 0.85, freq: "weekly" },
    { path: "/sabitiya", priority: 0.7, freq: "weekly" },
    { path: "/za-nas", priority: 0.6, freq: "yearly" },
    { path: "/kontakti", priority: 0.7, freq: "yearly" },
    { path: "/vaprosi", priority: 0.5, freq: "monthly" },
    ...(settings.delivery_text?.trim() ? [{ path: "/dostavki", priority: 0.5, freq: "monthly" as const }] : []),
    { path: "/poveritelnost", priority: 0.2, freq: "yearly" },
  ];
  return pages.map((p) => ({
    url: `${siteUrl}${p.path}`,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.priority,
  }));
}
