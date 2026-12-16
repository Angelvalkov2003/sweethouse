import { OpenStatus } from "@/components/layout/OpenStatus";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { Bow } from "@/components/brand/Bow";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Container } from "@/components/ui/Section";
import { PHOTOS, SITE } from "@/config/site";
import { phoneToTel } from "@/lib/format";
import { hoursSummary } from "@/lib/hours";
import { mapsEmbed, mapsLink } from "@/lib/maps";
import type { SiteSettings } from "@/types/database";
import { MapEmbed } from "./MapEmbed";
import { reveal } from "@/lib/reveal";

/** Dedicated „Посети ни“ page: hours, address, parking, socials, map. */
export function VisitUs({ settings }: { settings: SiteSettings }) {
  const hours = hoursSummary(settings.opening_hours);

  return (
    <>
      <Container className="pb-10 pt-12 md:pb-14 md:pt-20">
        <div className="grid items-end gap-10 md:grid-cols-[1.15fr_0.85fr] md:gap-14">
          <div {...reveal("up")}>
            <p className="text-small font-medium tracking-[0.04em] text-wine/80">Розовата къща · {SITE.city}</p>
            <h1 className="mt-3 text-display text-wine">Посети ни</h1>
            <Bow align="left" className="mt-6" />
            <p className="mt-5 max-w-[36ch] text-lg leading-relaxed text-plum/90">
              Паркирай отпред – местата на улицата са безплатни. Кафе, десерти и торти по поръчка те чакат на{" "}
              {SITE.streetAddress}.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink href={`tel:${phoneToTel(settings.phone)}`}>Обади се · {settings.phone}</ButtonLink>
              <ButtonLink href={mapsLink(settings)} variant="secondary" target="_blank" rel="noopener noreferrer">
                Отвори в Google Maps
              </ButtonLink>
            </div>
            <OpenStatus hours={settings.opening_hours} className="mt-5 text-small font-medium" />
          </div>

          <div className="relative" {...reveal("zoom", 120)}>
            <Photo
              src={PHOTOS.interiorVitrina.src}
              alt={PHOTOS.interiorVitrina.alt}
              sizes="(min-width: 768px) 28rem, 90vw"
              framed
              priority
              className="mx-auto w-full max-w-[22rem] md:ml-auto md:mr-0"
            />
          </div>
        </div>
      </Container>

      <section className="bg-petal" aria-labelledby="visit-details">
        <Container className="py-16 md:py-24">
          <h2 id="visit-details" className="sr-only">
            Работно време, адрес и контакти
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            <li className="visit-tile" {...reveal("up", 0)}>
              <p className="visit-tile__label">Работно време</p>
              <div className="mt-3 space-y-1">
                {hours.map((h) => (
                  <p key={h.label} className="tabular-nums leading-snug">
                    <span className="font-medium text-wine">{h.label}</span>
                    <span className="block text-plum/85">{h.value}</span>
                  </p>
                ))}
              </div>
            </li>
            <li className="visit-tile" {...reveal("up", 80)}>
              <p className="visit-tile__label">Адрес</p>
              <p className="mt-3 font-display text-[1.25rem] leading-snug text-wine">{settings.address}</p>
              <p className="mt-2 text-small text-plum/80">
                {SITE.landmark.charAt(0).toUpperCase() + SITE.landmark.slice(1)}.
              </p>
            </li>
            <li className="visit-tile" {...reveal("up", 160)}>
              <p className="visit-tile__label">Паркиране</p>
              <p className="mt-3 leading-relaxed text-plum/90">
                {settings.parking_note || "Безплатни места на улицата пред сладкарницата."}
              </p>
            </li>
            <li className="visit-tile" {...reveal("up", 240)}>
              <p className="visit-tile__label">Връзка</p>
              <a href={`tel:${phoneToTel(settings.phone)}`} className="link mt-3 inline-block font-display text-[1.35rem] tabular-nums">
                {settings.phone}
              </a>
              <a href={`mailto:${settings.email}`} className="link mt-2 block break-all text-small">
                {settings.email}
              </a>
              <SocialLinks
                urls={{
                  instagram: settings.instagram_url,
                  facebook: settings.facebook_url,
                  tiktok: settings.tiktok_url,
                }}
                className="mt-5"
              />
            </li>
          </ul>
        </Container>
      </section>

      <Container className="py-16 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div {...reveal("up")}>
            <h2 className="text-h2 text-wine">На картата</h2>
            <Bow align="left" className="mt-5" />
            <p className="mt-4 max-w-[42ch] text-plum/85">
              {SITE.streetAddress}, {SITE.city} – {SITE.region}.
            </p>
          </div>
        </div>
        <div className="visit-map mt-10" {...reveal("up", 120)}>
          <MapEmbed embedUrl={mapsEmbed(settings)} linkUrl={mapsLink(settings)} address={settings.address} />
        </div>
      </Container>
    </>
  );
}
