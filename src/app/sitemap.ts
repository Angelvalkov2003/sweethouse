import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number; freq: "weekly" | "monthly" | "yearly" }[] = [
    { path: "", priority: 1, freq: "weekly" },
    { path: "/menu", priority: 0.9, freq: "weekly" },
    { path: "/torti-po-poruchka", priority: 0.9, freq: "monthly" },
    { path: "/sabitiya", priority: 0.7, freq: "weekly" },
    { path: "/za-nas", priority: 0.6, freq: "yearly" },
    { path: "/kontakti", priority: 0.7, freq: "yearly" },
    { path: "/poveritelnost", priority: 0.2, freq: "yearly" },
  ];
  return pages.map((p) => ({
    url: `${siteUrl}${p.path}`,
    lastModified: now,
    changeFrequency: p.freq,
    priority: p.priority,
  }));
}
