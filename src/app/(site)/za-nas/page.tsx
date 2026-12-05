import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { ArchImage } from "@/components/ui/ArchImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { PHOTOS } from "@/config/site";
import { getSettings } from "@/lib/data/public";
import { hoursSummary } from "@/lib/hours";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "За нас",
  description:
    "Sweet House – Розовата къща е сладкарница и кафе в Стамболийски, близо до Пловдив и Пазарджик. Всички десерти приготвяме на място с подбрани продукти.",
  alternates: { canonical: "/za-nas" },
};

export default async function AboutPage() {
  const settings = await getSettings();
  const hours = hoursSummary(settings.opening_hours).map((h) => `${h.label} ${h.value}`).join(", ");
  return (
    <>
      <PageIntro title="Розовата къща">
        <p>
          Сладкарница и кафе на ул. „Търговска“ 78 в Стамболийски – на 5 минути от Еко парк Стамболийски и наблизо, ако
          идваш от Пловдив или Пазарджик.
        </p>
      </PageIntro>

      <Container>
        <div className="grid grid-cols-2 items-end gap-4 md:grid-cols-[1fr_1.25fr_1fr] md:gap-8">
          <ArchImage
            src={PHOTOS.interiorZala.src}
            alt={PHOTOS.interiorZala.alt}
            ratio="3 / 5"
            sizes="(min-width: 768px) 28vw, 45vw"
            priority
          />
          <ArchImage
            src={PHOTOS.interiorVitrina.src}
            alt={PHOTOS.interiorVitrina.alt}
            ratio="3 / 4"
            sizes="(min-width: 768px) 36vw, 90vw"
            framed
            priority
            className="order-first col-span-2 mx-auto w-full max-w-[24rem] md:order-none md:col-span-1 md:max-w-none"
          />
          <ArchImage
            src={PHOTOS.interiorDivani.src}
            alt={PHOTOS.interiorDivani.alt}
            ratio="3 / 5"
            sizes="(min-width: 768px) 28vw, 45vw"
          />
        </div>
      </Container>

      <Section labelledBy="story-h">
        <Container className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <SectionHeading id="story-h" title="Всичко се прави тук" />
          <div className="prose-sweet max-w-[62ch] text-lg">
            <p>
              Тортите по поръчка – за рожден ден, детски празник или друг специален повод – правим на място, с подбрани
              продукти. Също и бутиковите бенто торти, авторските десерти и сладкишите във витрината.
            </p>
            <p>
              Към тях има кафе, bubble tea и освежаващи напитки, а за да ги изпиеш спокойно – розови кадифени дивани,
              арки, огледала и цъфнали клони.
            </p>
            <p>
              В Розовата къща организираме и детски работилници, рождени дни и тематични събития.
            </p>
          </div>
        </Container>
      </Section>

      <Section cornice labelledBy="cta-h">
        <Container className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading id="cta-h" title="Заповядай на кафе и десерт." intro={`Работно време: ${hours.charAt(0).toLowerCase()}${hours.slice(1)}.`} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <ButtonLink href="/kontakti">Как да ни намериш</ButtonLink>
            <ButtonLink href="/menu" variant="quiet">
              Виж менюто
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
