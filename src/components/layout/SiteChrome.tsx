import type { ReactNode } from "react";
import { SITE, SITE_NAME } from "@/config/site";
import { getSettings } from "@/lib/data/public";
import { siteUrl } from "@/lib/env";
import { openingHoursSpecification } from "@/lib/hours";
import { FloatingCtas } from "./FloatingCtas";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileBar } from "./MobileBar";
import { PromoBar } from "./PromoBar";
import { promoScript } from "./promo-script";
import { RevealObserver } from "./RevealObserver";
import { REVEAL_SCRIPT } from "@/lib/reveal";

/** Header, promo strip, footer and mobile bar around every public page. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  const promo = settings.promo_enabled && settings.promo_text ? settings.promo_text : null;
  const promoKey = promo ? `${promo}|${settings.updated_at}` : "";

  const sameAs = [settings.instagram_url, settings.facebook_url, settings.tiktok_url].filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Bakery", "CafeOrCoffeeShop"],
    "@id": `${siteUrl}/#business`,
    name: SITE_NAME,
    url: siteUrl,
    image: `${siteUrl}/opengraph-image`,
    logo: `${siteUrl}/icons/icon-512.png`,
    telephone: settings.phone,
    email: settings.email,
    description: SITE.description,
    servesCuisine: ["Торти", "Десерти", "Кафе", "Bubble tea"],
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.streetAddress,
      addressLocality: SITE.city,
      addressCountry: SITE.country,
    },
    openingHoursSpecification: openingHoursSpecification(settings.opening_hours),
    ...(settings.maps_url ? { hasMap: settings.maps_url } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: REVEAL_SCRIPT }} />
      {promo && <script dangerouslySetInnerHTML={{ __html: promoScript(promoKey) }} />}
      <a
        href="#main"
        className="sr-only z-50 bg-wine px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Към съдържанието
      </a>
      {promo && <PromoBar text={promo} storageKey={promoKey} />}
      <Header
        phone={settings.phone}
        address={settings.address}
        menuEnabled={settings.menu_enabled}
        socials={{ instagram: settings.instagram_url, facebook: settings.facebook_url, tiktok: settings.tiktok_url }}
      />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer settings={settings} />
      <FloatingCtas />
      <MobileBar />
      <RevealObserver />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </>
  );
}
