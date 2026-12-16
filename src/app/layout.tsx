import type { Metadata, Viewport } from "next";
import { Caveat, Onest, Yeseva_One } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SEO } from "@/config/seo";
import { SITE, SITE_NAME } from "@/config/site";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const yeseva = Yeseva_One({
  weight: "400",
  subsets: ["cyrillic", "latin"],
  display: "swap",
  variable: "--font-yeseva",
});

const onest = Onest({
  subsets: ["cyrillic", "latin"],
  display: "swap",
  variable: "--font-onest",
});

const caveat = Caveat({
  subsets: ["cyrillic", "latin"],
  display: "swap",
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: SEO.titleDefault,
    template: `%s | ${SITE_NAME}`,
  },
  description: SEO.description,
  applicationName: SITE_NAME,
  keywords: [...SEO.keywords],
  authors: [{ name: SITE_NAME, url: siteUrl }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "food",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "bg_BG",
    siteName: SITE_NAME,
    title: SEO.titleDefault,
    description: SEO.description,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: SEO.titleDefault,
    description: SEO.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  other: {
    "geo.region": "BG-16",
    "geo.placename": SITE.city,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bg" className={`${yeseva.variable} ${onest.variable} ${caveat.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-white text-plum">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
