import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { navLinks, SITE, SITE_NAME } from "@/config/site";
import { phoneToTel } from "@/lib/format";
import { hoursSummary } from "@/lib/hours";
import { mapsLink } from "@/lib/maps";
import type { SiteSettings } from "@/types/database";
import { OpenStatus } from "./OpenStatus";

const footLink = "underline decoration-rose underline-offset-4 transition-[text-decoration-color] hover:decoration-wine";

export function Footer({ settings }: { settings: SiteSettings }) {
  const hours = hoursSummary(settings.opening_hours);
  const year = new Date().getFullYear();
  return (
    <footer className="bg-petal pb-28 text-plum sm:pb-0">
      <div className="mx-auto max-w-site px-5 pt-16 sm:px-8 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo className="w-[11rem]" />
            <p className="mt-5 max-w-[32ch] text-small">
              Сладкарница и кафе в {SITE.city}, {SITE.region}.
            </p>
            <OpenStatus hours={settings.opening_hours} className="mt-6 text-small font-medium" />
          </div>

          <div>
            <h2 className="font-sans text-small font-semibold text-wine">Работно време</h2>
            <dl className="mt-3 space-y-1 text-small">
              {hours.map((h) => (
                <div key={h.label} className="flex flex-wrap gap-x-2">
                  <dt>{h.label}</dt>
                  <dd className="tabular-nums">{h.value}</dd>
                </div>
              ))}
            </dl>
            <h2 className="mt-8 font-sans text-small font-semibold text-wine">Адрес</h2>
            <address className="mt-3 text-small not-italic">
              {settings.address}
              <br />
              <a href={mapsLink(settings)} target="_blank" rel="noopener noreferrer" className={`mt-1 inline-block ${footLink}`}>
                Отвори в Google Maps
              </a>
            </address>
          </div>

          <div>
            <h2 className="font-sans text-small font-semibold text-wine">Връзка</h2>
            <ul className="mt-3 space-y-2 text-small">
              <li>
                <a href={`tel:${phoneToTel(settings.phone)}`} className={`tabular-nums ${footLink}`}>
                  {settings.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.email}`} className={`break-all ${footLink}`}>
                  {settings.email}
                </a>
              </li>
              {settings.instagram_url && (
                <li>
                  <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className={footLink}>
                    Instagram
                  </a>
                </li>
              )}
              {settings.facebook_url && (
                <li>
                  <a href={settings.facebook_url} target="_blank" rel="noopener noreferrer" className={footLink}>
                    Facebook
                  </a>
                </li>
              )}
              {settings.tiktok_url && (
                <li>
                  <a href={settings.tiktok_url} target="_blank" rel="noopener noreferrer" className={footLink}>
                    TikTok
                  </a>
                </li>
              )}
            </ul>
          </div>

          <nav aria-label="Долна навигация">
            <ul className="mt-0 space-y-2 text-small md:mt-0">
              {navLinks(settings.menu_enabled).map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="underline-offset-4 hover:text-wine hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/poruchka" className="underline-offset-4 hover:text-wine hover:underline">
                  Моята поръчка
                </Link>
              </li>
              {settings.delivery_text?.trim() && (
                <li>
                  <Link href="/dostavki" className="underline-offset-4 hover:text-wine hover:underline">
                    Доставки
                  </Link>
                </li>
              )}
              <li>
                <Link href="/vaprosi" className={`font-medium text-wine ${footLink}`}>
                  Въпроси
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-rose/40 py-6 text-small text-plum/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE_NAME}
          </p>
          <Link href="/poveritelnost" className={footLink}>
            Поверителност
          </Link>
        </div>

        <div className="border-t border-rose/30 pb-8 pt-8 sm:pb-10">
          <a
            href="https://avoex.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="avoex-cred group mx-auto flex w-fit flex-col items-center text-center"
            aria-label="Изработено от Avoex"
          >
            <span className="avoex-cred__label">Изработено от:</span>
            <span className="avoex-badge">
              <span className="avoex-badge__ring" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/avoex-remover-bg.png" alt="" width={96} height={96} className="avoex-badge__logo" />
            </span>
            <span className="avoex-badge__name">avoex</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
