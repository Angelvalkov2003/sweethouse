import Link from "next/link";
import { NAV_LINKS, SITE, SITE_NAME } from "@/config/site";
import { phoneToTel } from "@/lib/format";
import { hoursSummary } from "@/lib/hours";
import { mapsLink } from "@/lib/maps";
import type { SiteSettings } from "@/types/database";
import { OpenStatus } from "./OpenStatus";

export function Footer({ settings }: { settings: SiteSettings }) {
  const hours = hoursSummary(settings.opening_hours);
  const year = new Date().getFullYear();
  return (
    <footer className="bg-plum pb-28 text-white sm:pb-0">
      <div className="mx-auto max-w-site px-5 pt-16 sm:px-8 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <p className="font-display text-[2rem] leading-tight text-white">
              Sweet House
              <span className="block text-[1.25rem] text-blush">Розовата къща</span>
            </p>
            <p className="mt-4 max-w-[32ch] text-small text-white/85">
              Сладкарница и кафе в {SITE.city}, {SITE.region}.
            </p>
            <OpenStatus hours={settings.opening_hours} tone="dark" className="mt-6 text-small font-medium" />
          </div>

          <div>
            <h2 className="font-sans text-small font-semibold text-blush">Работно време</h2>
            <dl className="mt-3 space-y-1 text-small">
              {hours.map((h) => (
                <div key={h.label} className="flex flex-wrap gap-x-2">
                  <dt>{h.label}</dt>
                  <dd className="tabular-nums">{h.value}</dd>
                </div>
              ))}
            </dl>
            <h2 className="mt-8 font-sans text-small font-semibold text-blush">Адрес</h2>
            <address className="mt-3 text-small not-italic">
              {settings.address}
              <br />
              <a href={mapsLink(settings)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block underline underline-offset-4 hover:decoration-2">
                Отвори в Google Maps
              </a>
            </address>
          </div>

          <div>
            <h2 className="font-sans text-small font-semibold text-blush">Връзка</h2>
            <ul className="mt-3 space-y-2 text-small">
              <li>
                <a href={`tel:${phoneToTel(settings.phone)}`} className="underline underline-offset-4 hover:decoration-2">
                  {settings.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`} className="break-all underline underline-offset-4 hover:decoration-2">
                  {settings.email}
                </a>
              </li>
              {settings.instagram_url && (
                <li>
                  <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:decoration-2">
                    Instagram
                  </a>
                </li>
              )}
              {settings.facebook_url && (
                <li>
                  <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:decoration-2">
                    Facebook
                  </a>
                </li>
              )}
            </ul>
          </div>

          <nav aria-label="Долна навигация">
            <h2 className="font-sans text-small font-semibold text-blush">Сайт</h2>
            <ul className="mt-3 space-y-2 text-small">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="underline-offset-4 hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/poruchka" className="underline-offset-4 hover:underline">
                  Моята поръчка
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/20 py-6 text-small text-white/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_NAME}
          </p>
          <Link href="/poveritelnost" className="underline underline-offset-4 hover:text-white">
            Поверителност
          </Link>
        </div>
      </div>
    </footer>
  );
}
