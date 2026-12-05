import type { MetadataRoute } from "next";
import { SITE, SITE_NAME, SITE_SHORT_NAME } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_SHORT_NAME,
    description: SITE.description,
    lang: "bg",
    start_url: "/",
    display: "standalone",
    background_color: "#F1DFDD",
    theme_color: "#F1DFDD",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
