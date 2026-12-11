import type { Metadata } from "next";
import { VisitUs } from "@/components/site/VisitUs";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section } from "@/components/ui/Section";
import { SITE } from "@/config/site";
import { getSettings } from "@/lib/data/public";
import { phoneToTel } from "@/lib/format";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Контакти",
  description:
    "Sweet House – Розовата къща: ул. „Търговска“ 78, Стамболийски. Телефон 0885 299 977. Отворено всеки ден 08:00 – 20:00. Безплатно паркиране на улицата.",
  alternates: { canonical: "/kontakti" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const socials = [
    { label: "Instagram", href: settings.instagram_url },
    { label: "Facebook", href: settings.facebook_url },
    { label: "TikTok", href: settings.tiktok_url },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));
  return (
    <>
      <div className="pt-12 md:pt-20">
        <VisitUs settings={settings} title="Контакти" as="h1" headingId="contact-h" />
      </div>

      <Section labelledBy="reach-h">
        <Container className="grid gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <h2 id="reach-h" className="text-h2">
              Как да стигнеш
            </h2>
            <p className="mt-4 max-w-[56ch]">
              Намираме се на {SITE.streetAddress} в {SITE.city}, {SITE.landmark} – {SITE.region}.
            </p>
            <p className="mt-4 max-w-[56ch]">{settings.parking_note}</p>
          </div>
          <div className="panel">
            <h2 className="text-h3">Пиши или звънни</h2>
            <p className="mt-2">За торти по поръчка, събития или просто въпрос.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={`tel:${phoneToTel(settings.phone)}`}>Обади се</ButtonLink>
              <ButtonLink href={`mailto:${settings.email}`} variant="secondary">
                Изпрати имейл
              </ButtonLink>
            </div>
            <p className="mt-6 text-small">
              <a href={`mailto:${settings.email}`} className="link break-all">
                {settings.email}
              </a>
            </p>
            {socials.length > 0 && (
              <p className="mt-2 text-small">
                {socials.map((s, i) => (
                  <span key={s.label}>
                    {i > 0 && " · "}
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className="link">
                      {s.label}
                    </a>
                  </span>
                ))}
              </p>
            )}
          </div>
        </Container>
      </Section>
    </>
  );
}
