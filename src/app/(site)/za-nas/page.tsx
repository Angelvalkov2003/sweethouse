import type { Metadata } from "next";
import { PageIntro } from "@/components/site/PageIntro";
import { PhotoGallery } from "@/components/site/PhotoGallery";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { PHOTOS } from "@/config/site";
import { getSettings } from "@/lib/data/public";
import { hoursSummary } from "@/lib/hours";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "За нас – сладкарница Розовата къща",
  description:
    "Сладкарница и кафе Sweet House – Розовата къща в Стамболийски, близо до Пловдив и Пазарджик. Десертите приготвяме на място с подбрани продукти.",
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
        {/* The vitrina leads on phones (full width); each photo opens in the zoomable lightbox. */}
        <PhotoGallery
          photos={[PHOTOS.interiorZala, PHOTOS.interiorVitrina, PHOTOS.interiorDivani]}
          feature={1}
          priority
        />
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
            <ButtonLink href="/kontakti">Посети ни</ButtonLink>
            <ButtonLink href="/torti-po-poruchka" variant="quiet">
              Торти по поръчка
            </ButtonLink>
          </div>
        </Container>
      </Section>
    </>
  );
}
