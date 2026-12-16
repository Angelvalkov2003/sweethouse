import type { Metadata } from "next";
import { HomeHero } from "@/components/site/HomeHero";
import { HighlightsSlider } from "@/components/site/HighlightsSlider";
import { PhotoGallery } from "@/components/site/PhotoGallery";
import { OrderSteps } from "@/components/site/OrderSteps";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { SEO } from "@/config/seo";
import { PHOTOS, SITE } from "@/config/site";
import { getGallery, getHighlights, getSettings } from "@/lib/data/public";
import { reveal } from "@/lib/reveal";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: SEO.titleDefault },
  description: SEO.description,
  alternates: { canonical: "/" },
  // openGraph comes from the root layout; a page-level openGraph would drop the shared banner image.
};

export default async function HomePage() {
  const [settings, gallery, highlights] = await Promise.all([
    getSettings(),
    getGallery(),
    getHighlights(),
  ]);
  const secondary = settings.menu_enabled
    ? { href: "/menu", label: "Виж менюто" }
    : { href: "/deserti", label: "Нашите десерти" };

  return (
    <>
      <HomeHero settings={settings} secondary={secondary} />

      {/* 2. Highlights of the week/month */}
      {highlights.length > 0 && (
        <Section tone="petal" labelledBy="highlights-heading">
          <Container>
            <HighlightsSlider
              items={highlights}
              label={settings.highlights_title}
              heading={<SectionHeading id="highlights-heading" title={settings.highlights_title} />}
            />
          </Container>
        </Section>
      )}

      {/* 3. Custom cakes – photo on the right from md up */}
      <Section labelledBy="cakes-heading">
        <Container className="grid items-center gap-12 md:grid-cols-[1.15fr_0.85fr] md:gap-16">
          <div>
            <SectionHeading
              id="cakes-heading"
              title="Кажи ни повода&nbsp;– тортата е наша грижа."
              intro="Рожден ден, детски празник или друг специален повод. Изпрати идея, снимка или само възрастта на рожденика – останалото ще уточним заедно."
            />
            <div className="panel mt-10" {...reveal("left", 150)}>
              <OrderSteps />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" {...reveal("up", 250)}>
              <ButtonLink href="/torti-po-poruchka#zayavka">Поръчай торта</ButtonLink>
              <ButtonLink href="/torti-po-poruchka" variant="quiet">
                Повече за тортите
              </ButtonLink>
            </div>
          </div>
          <Photo
            src={PHOTOS.tortaZaiche.src}
            alt={PHOTOS.tortaZaiche.alt}
            sizes="(min-width: 768px) 36vw, 90vw"
            framed
            className="mx-auto w-full max-w-[26rem]"
          />
        </Container>
      </Section>

      {/* 4. Birthdays & workshops – salon photo on the left from md up */}
      <Section tone="petal" labelledBy="events-heading">
        <Container className="grid items-center gap-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
          <Photo
            src={PHOTOS.interiorDivani.src}
            alt={PHOTOS.interiorDivani.alt}
            sizes="(min-width: 768px) 32vw, 90vw"
            className="mx-auto w-full max-w-[24rem]"
          />
          <div>
            <SectionHeading
              id="events-heading"
              title="Рожден ден с торта, свещички и много смях."
              intro="Организираме детски работилници, рождени дни и тематични събития в Розовата къща. Кажи ни датата и колко деца ще дойдат – ще измислим останалото заедно."
            />
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" {...reveal("up", 250)}>
              <ButtonLink href="/sabitiya#zapitvane">Изпрати запитване</ButtonLink>
              <ButtonLink href="/sabitiya" variant="quiet">
                Виж събитията
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>

      {/* 5. Gallery */}
      <Section labelledBy="gallery-heading">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              id="gallery-heading"
              title="От витрината"
              intro="Някои от тортите и сладкишите, които сме правили. Новите показваме първо в Instagram."
            />
            {settings.instagram_url && (
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="link text-lg" {...reveal("left", 200)}>
                @{SITE.instagramHandle} в Instagram
              </a>
            )}
          </div>
          <div className="mt-12 pb-12">
            <PhotoGallery photos={gallery} />
          </div>
        </Container>
      </Section>

    </>
  );
}
