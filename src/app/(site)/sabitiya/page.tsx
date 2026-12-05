import type { Metadata } from "next";
import { EventInquiryForm } from "@/components/forms/EventInquiryForm";
import { PageIntro } from "@/components/site/PageIntro";
import { ArchImage } from "@/components/ui/ArchImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { PHOTOS } from "@/config/site";
import { getSettings, getUpcomingEvents } from "@/lib/data/public";
import { formatDateTime, formatPrice, formatWeekday } from "@/lib/format";
import { toFormSettings } from "@/lib/form-settings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Детски рождени дни и работилници",
  description:
    "Детски рожден ден, работилници и тематични събития в Sweet House – Розовата къща, Стамболийски. Изпрати запитване за дата.",
  alternates: { canonical: "/sabitiya" },
};

const KINDS = [
  { title: "Детски работилници", text: "Малки сладкари, големи престилки и много смях." },
  { title: "Рождени дни", text: "Празник в Розовата къща – с торта, свещички и приятели." },
  { title: "Тематични събития", text: "Празнични и тематични срещи. Датите обявяваме тук и в Instagram." },
];

export default async function EventsPage() {
  const [settings, events] = await Promise.all([getSettings(), getUpcomingEvents()]);

  return (
    <>
      <PageIntro
        title="Събития в Розовата къща"
        aside={
          <ArchImage
            src={PHOTOS.interiorZala.src}
            alt={PHOTOS.interiorZala.alt}
            ratio="3 / 4"
            sizes="(min-width: 768px) 22rem, 80vw"
            priority
            framed
            className="mx-auto w-full max-w-[18rem] md:max-w-[22rem]"
          />
        }
      >
        <p>Организираме детски работилници, рождени дни и тематични събития. Кажи ни датата – ще измислим останалото заедно.</p>
        <div className="mt-8">
          <ButtonLink href="#zapitvane">Изпрати запитване</ButtonLink>
        </div>
      </PageIntro>

      <Section cornice labelledBy="kinds-h">
        <Container>
          <h2 id="kinds-h" className="sr-only">
            Какво организираме
          </h2>
          <ul className="grid gap-10 md:grid-cols-3 md:gap-8">
            {KINDS.map((k) => (
              <li key={k.title} className="border-t border-rose pt-6">
                <h3 className="text-h3">{k.title}</h3>
                <p className="mt-2">{k.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="blush" labelledBy="upcoming-h">
        <Container>
          <SectionHeading id="upcoming-h" title="Предстоящи събития" />
          {events.length === 0 ? (
            <p className="mt-6 max-w-[56ch] text-lg">
              Организираме рождени дни и работилници по заявка. Новите събития обявяваме и в{" "}
              {settings.instagram_url ? (
                <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="link">
                  Instagram
                </a>
              ) : (
                "Instagram"
              )}
              .
            </p>
          ) : (
            <ul className="mt-10 divide-y divide-wine/20 border-y border-wine/20">
              {events.map((e) => (
                <li key={e.id} className="grid gap-4 py-8 md:grid-cols-[12rem_1fr_auto] md:gap-10">
                  <p className="font-display text-h3 text-wine">
                    {formatDateTime(e.starts_at)}
                    <span className="mt-1 block font-sans text-small capitalize text-plum">{formatWeekday(e.starts_at)}</span>
                  </p>
                  <div>
                    <h3 className="text-h3">{e.title}</h3>
                    {e.description && <p className="mt-2 max-w-[60ch] whitespace-pre-line">{e.description}</p>}
                    <p className="mt-2 text-small">
                      {e.price_cents !== null && <>Цена: {formatPrice(e.price_cents)}</>}
                      {e.price_cents !== null && e.capacity && " · "}
                      {e.capacity && <>Места: {e.capacity}</>}
                    </p>
                  </div>
                  {e.image_url && (
                    <ArchImage src={e.image_url} alt={e.title} ratio="3 / 4" sizes="8rem" className="w-28 md:w-32" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </Container>
      </Section>

      <Section labelledBy="inquiry-h">
        <Container>
          <div id="zapitvane" className="mx-auto max-w-[44rem] scroll-mt-28">
            <SectionHeading
              id="inquiry-h"
              title="Запитване за събитие"
              intro="Кажи ни какво празнуваме, кога и колко гости очакваш. Ще ти се обадим, за да уточним детайлите."
            />
            <div className="menu-card mt-10">
              <EventInquiryForm settings={toFormSettings(settings)} />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
