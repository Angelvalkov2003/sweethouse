import { Container } from "@/components/ui/Section";
import { SITE } from "@/config/site";
import { phoneToTel } from "@/lib/format";
import { hoursSummary } from "@/lib/hours";
import { mapsEmbed, mapsLink } from "@/lib/maps";
import type { SiteSettings } from "@/types/database";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { MapEmbed } from "./MapEmbed";
import { reveal } from "@/lib/reveal";

/** Hours, address, parking, socials and the click-to-load map. */
export function VisitUs({
  settings,
  headingId = "visit-heading",
  title = "Посети ни",
  as: As = "h2",
}: {
  settings: SiteSettings;
  headingId?: string;
  title?: string;
  as?: "h1" | "h2";
}) {
  const hours = hoursSummary(settings.opening_hours);
  return (
    <Container>
      <div className="grid gap-10 md:grid-cols-[1fr_1.15fr] md:gap-14">
        <div className="panel" {...reveal("left")}>
          <As id={headingId} className={As === "h1" ? "text-display" : "text-h2"}>
            {title}
          </As>
          <p className="mt-3">Паркирай отпред – местата на улицата са безплатни.</p>

          <dl className="mt-8 space-y-6">
            <div>
              <dt className="font-display text-h3 text-wine">Работно време</dt>
              <dd className="mt-1">
                {hours.map((h) => (
                  <span key={h.label} className="block tabular-nums">
                    {h.label}, {h.value}
                  </span>
                ))}
                <OpenStatus hours={settings.opening_hours} className="mt-2 text-small font-medium" />
              </dd>
            </div>
            <div>
              <dt className="font-display text-h3 text-wine">Адрес</dt>
              <dd className="mt-1">
                {settings.address}
                <span className="block text-small">{SITE.landmark.charAt(0).toUpperCase() + SITE.landmark.slice(1)}.</span>
              </dd>
            </div>
            {settings.parking_note && (
              <div>
                <dt className="font-display text-h3 text-wine">Паркиране</dt>
                <dd className="mt-1">{settings.parking_note}</dd>
              </div>
            )}
            <div>
              <dt className="font-display text-h3 text-wine">Телефон</dt>
              <dd className="mt-1">
                <a href={`tel:${phoneToTel(settings.phone)}`} className="link tabular-nums">
                  {settings.phone}
                </a>
              </dd>
            </div>
          </dl>

          <SocialLinks
            urls={{
              instagram: settings.instagram_url,
              facebook: settings.facebook_url,
              tiktok: settings.tiktok_url,
            }}
            email={settings.email}
            className="mt-8"
          />
        </div>

        <div {...reveal("right", 150)}>
          <MapEmbed embedUrl={mapsEmbed(settings)} linkUrl={mapsLink(settings)} address={settings.address} />
        </div>
      </div>
    </Container>
  );
}
