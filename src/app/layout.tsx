import type { Metadata, Viewport } from "next";
import { Onest, Yeseva_One } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} · сладкарница и кафе в Стамболийски`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE.description,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "bg_BG",
    siteName: SITE_NAME,
    url: "/",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bg" className={`${yeseva.variable} ${onest.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh bg-white text-plum">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
