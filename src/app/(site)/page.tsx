import Link from "next/link";
import { Bow } from "@/components/brand/Bow";
import { OpenStatus } from "@/components/layout/OpenStatus";
import { HeroVideo } from "@/components/site/HeroVideo";
import { HighlightsSlider } from "@/components/site/HighlightsSlider";
import { ProductCard } from "@/components/menu/ProductCard";
import { PhotoGallery } from "@/components/site/PhotoGallery";
import { OrderSteps } from "@/components/site/OrderSteps";
import { VisitUs } from "@/components/site/VisitUs";
import { Photo } from "@/components/ui/Photo";
import { SmartImage } from "@/components/ui/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { PHOTOS, SITE } from "@/config/site";
import { getGallery, getHighlights, getQuickProducts, getSettings } from "@/lib/data/public";
import { phoneToTel } from "@/lib/format";
import { heroVideoPoster, imageAtWidth } from "@/lib/media";
import { reveal } from "@/lib/reveal";

export const revalidate = 3600;

export default async function HomePage() {
  const [settings, quick, gallery, highlights] = await Promise.all([
    getSettings(),
    getQuickProducts(),
    getGallery(),
    getHighlights(),
  ]);
  const secondary = settings.menu_enabled
    ? { href: "/menu", label: "Виж менюто" }
    : quick.length > 0
      ? { href: "#za-vkashti", label: settings.quick_title }
      : null;
  const quickIntro =
    settings.quick_intro ??
    "Добави каквото искаш, избери кога да го вземеш от сладкарницата – ще ти се обадим, за да потвърдим.";

  return (
    <>
      {/* 1. Banner: admin video/photo, otherwise the built-in salon shots (phone + desktop). The welcome panel sits over its lower edge. */}
      <section aria-labelledby="hero-heading">
        <div className="relative">
          {/* On lg+ the banner fills the first screen below the header, leaving room for the panel's overhang. */}
          <div className="relative h-[min(52svh,26rem)] w-full overflow-hidden bg-petal sm:h-[min(56svh,36rem)] lg:h-[calc(100svh-9.5rem)] lg:max-h-[54rem] lg:min-h-[32rem]">
            {settings.hero_video_url ? (
              <HeroVideo
                src={settings.hero_video_url}
                poster={
                  settings.hero_image_url
                    ? imageAtWidth(settings.hero_image_url, 1920)
                    : heroVideoPoster(settings.hero_video_url, 1920) ?? PHOTOS.heroDesktop.src
                }
              />
            ) : settings.hero_image_url ? (
              <SmartImage src={settings.hero_image_url} alt="" fill priority sizes="100vw" className="object-cover" />
            ) : (
              <>
                {/* Phone / tablet: the portrait shot of the counter. Desktop: the wide salon. */}
                <SmartImage
                  src={PHOTOS.heroPhone.src}
                  alt={PHOTOS.heroPhone.alt}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-[50%_42%] lg:hidden"
                />
                <SmartImage
                  src={PHOTOS.heroDesktop.src}
                  alt={PHOTOS.heroDesktop.alt}
                  fill
                  priority
                  sizes="100vw"
                  className="hidden object-cover object-[50%_45%] lg:block"
                />
              </>
            )}
          </div>

          <Container className="relative -mt-12 sm:-mt-20 lg:absolute lg:inset-x-0 lg:bottom-0 lg:mt-0">
            <div className="panel bg-white sm:max-w-[36rem] lg:w-[37rem] lg:max-w-none lg:translate-y-12">
              <h1
                id="hero-heading"
                className="text-display text-balance motion-safe:animate-hero-drop lg:[@media(max-height:52rem)]:text-[3.4rem]"
              >
                Заслужаваш торта и&nbsp;кафе.
              </h1>
              <Bow align="left" className="mt-5 motion-safe:animate-hero-left md:mt-6" />
              <p className="mt-5 max-w-[32rem] leading-relaxed text-plum/90 motion-safe:animate-hero-left sm:text-lg md:mt-6 lg:text-xl lg:leading-relaxed lg:[@media(max-height:52rem)]:text-lg">
                Розовата къща на ул.&nbsp;„Търговска“ 78 в&nbsp;Стамболийски. Торти по поръчка, бенто торти, авторски
                десерти и bubble tea – всичко правим тук, на място.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 motion-safe:animate-hero-up md:mt-9">
                <ButtonLink href="/torti-po-poruchka#zayavka">Поръчай торта</ButtonLink>
                {secondary && (
                  <ButtonLink href={secondary.href} variant="quiet" className="text-lg">
                    {secondary.label}
                  </ButtonLink>
                )}
              </div>
            </div>
          </Container>
        </div>

        <Container className="pb-16 pt-8 md:pb-20 lg:pt-5">
          <div className="text-small lg:ml-auto lg:w-max lg:text-right">
            <OpenStatus hours={settings.opening_hours} className="font-medium" />
            <p className="mt-1">
              <a href={`tel:${phoneToTel(settings.phone)}`} className="link tabular-nums">
                {settings.phone}
              </a>
            </p>
          </div>
        </Container>
      </section>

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

      {/* 3. Quick order: what can be ordered for home right now */}
      {quick.length > 0 && (
        <Section id="za-vkashti" labelledBy="quick-heading" className="scroll-mt-16">
          {quick.length < 3 ? (
            // One or two dishes would leave a gap in a three-column grid, so they sit beside the heading.
            <Container className="grid items-center gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
              <div>
                <SectionHeading id="quick-heading" title={settings.quick_title} intro={quickIntro} />
                <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4" {...reveal("up", 250)}>
                  {settings.orders_enabled && (
                    <ButtonLink href="/poruchka" variant="secondary">
                      Към поръчката
                    </ButtonLink>
                  )}
                  {settings.menu_enabled && (
                    <ButtonLink href="/menu" variant="quiet">
                      Цялото меню
                    </ButtonLink>
                  )}
                </div>
              </div>
              <ul
                className={`grid gap-x-6 gap-y-14 md:gap-x-10 ${quick.length === 2 ? "grid-cols-2" : "mx-auto w-full max-w-[22rem]"}`}
              >
                {quick.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} ordersEnabled={settings.orders_enabled} />
                ))}
              </ul>
            </Container>
          ) : (
            <Container>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <SectionHeading id="quick-heading" title={settings.quick_title} intro={quickIntro} />
                {settings.menu_enabled && (
                  <Link href="/menu" className="link text-lg" {...reveal("left", 200)}>
                    Цялото меню
                  </Link>
                )}
              </div>
              <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-3 md:gap-x-12 md:gap-y-16">
                {quick.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} ordersEnabled={settings.orders_enabled} />
                ))}
              </ul>
              {settings.orders_enabled && (
                <p className="mt-14 text-center" {...reveal("up")}>
                  <ButtonLink href="/poruchka" variant="secondary">
                    Към поръчката
                  </ButtonLink>
                </p>
              )}
            </Container>
          )}
        </Section>
      )}

      {/* 4. Custom cakes */}
      <Section cornice={quick.length > 0} labelledBy="cakes-heading">
        <Container className="grid items-center gap-12 md:grid-cols-[1.2fr_0.8fr] md:gap-16">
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
            sizes="(min-width: 768px) 40vw, 90vw"
            framed
            reveal={150}
            className="mx-auto w-full max-w-[26rem]"
          />
        </Container>
      </Section>

      {/* 5. Birthdays & workshops */}
      <Section tone="petal" labelledBy="events-heading">
        <Container className="grid items-center gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
          <div className="md:order-2">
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
          <Photo
            src={PHOTOS.interiorDivani.src}
            alt={PHOTOS.interiorDivani.alt}
            sizes="(min-width: 768px) 36vw, 90vw"
            reveal={150}
            className="mx-auto w-full max-w-[24rem] md:order-1"
          />
        </Container>
      </Section>

      {/* 6. Gallery */}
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

      {/* 7. Visit us */}
      <Section id="visit" cornice labelledBy="visit-heading" className="scroll-mt-20">
        <VisitUs settings={settings} />
      </Section>
    </>
  );
}
