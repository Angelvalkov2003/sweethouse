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
    : { href: "#za-vkashti", label: "Поръчай за вкъщи" };
  const quickIntro =
    settings.quick_intro ??
    "Добави каквото искаш, избери кога да го вземеш от сладкарницата – ще ти се обадим, за да потвърдим.";

  return (
    <>
      {/* 1. Welcome: phones – full portrait with the panel high over it; desktop – text left, portrait right. */}
      <section aria-labelledby="hero-heading" className="overflow-x-clip">
        <div className="relative">
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-petal lg:hidden">
            {settings.hero_video_url ? (
              <HeroVideo
                src={settings.hero_video_url}
                poster={
                  settings.hero_image_url
                    ? imageAtWidth(settings.hero_image_url, 1080)
                    : heroVideoPoster(settings.hero_video_url, 1080) ?? PHOTOS.heroPhone.src
                }
              />
            ) : (
              <SmartImage
                src={settings.hero_image_url ?? PHOTOS.heroPhone.src}
                alt={settings.hero_image_url ? "" : PHOTOS.heroPhone.alt}
                fill
                priority
                sizes="100vw"
                className="object-cover object-[50%_40%] motion-safe:animate-hero-zoom"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-gradient-to-t from-white via-white/75 to-transparent"
            />
          </div>

          <Container className="relative z-10 -mt-36 pb-12 sm:-mt-44 sm:pb-16 lg:mt-0 lg:pb-20 lg:pt-14">
            <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14 xl:gap-16">
              <div className="panel bg-white motion-safe:animate-hero-panel">
                <h1 id="hero-heading" className="text-display text-balance motion-safe:animate-hero-drop">
                  Заслужаваш торта и&nbsp;кафе.
                </h1>
                <Bow align="left" className="hero-bow mt-5 md:mt-6" />
                <p className="mt-5 max-w-[32rem] leading-relaxed text-plum/90 motion-safe:animate-hero-left sm:text-lg md:mt-6 lg:text-xl lg:leading-relaxed">
                  Розовата къща на ул.&nbsp;„Търговска“ 78 в&nbsp;Стамболийски. Торти по поръчка, бенто торти, авторски
                  десерти и bubble tea – всичко правим тук, на място.
                </p>
                <div className="mt-9 hidden flex-wrap items-center gap-x-8 gap-y-3 motion-safe:animate-hero-up lg:flex">
                  <ButtonLink href="/torti-po-poruchka#zayavka">Поръчай торта</ButtonLink>
                  {secondary && (
                    <ButtonLink href={secondary.href} variant="quiet" className="text-lg">
                      {secondary.label}
                    </ButtonLink>
                  )}
                </div>
              </div>

              <div className="relative mx-auto hidden w-full max-w-[28rem] overflow-hidden xl:max-w-[32rem] lg:block motion-safe:animate-hero-panel [animation-delay:140ms]">
                {settings.hero_video_url ? (
                  <div className="relative aspect-[4/5] overflow-hidden bg-petal">
                    <HeroVideo
                      src={settings.hero_video_url}
                      poster={
                        settings.hero_image_url
                          ? imageAtWidth(settings.hero_image_url, 1200)
                          : heroVideoPoster(settings.hero_video_url, 1200) ?? PHOTOS.heroPhone.src
                      }
                    />
                  </div>
                ) : (
                  <Photo
                    src={settings.hero_image_url ?? PHOTOS.heroPhone.src}
                    alt={settings.hero_image_url ? "" : PHOTOS.heroPhone.alt}
                    sizes="(min-width: 1280px) 32rem, 28rem"
                    framed
                    priority
                    className="[&_img]:motion-safe:animate-hero-zoom"
                  />
                )}
              </div>
            </div>

            <div className="mt-6 text-small lg:mt-10 lg:text-right">
              <OpenStatus hours={settings.opening_hours} className="font-medium" />
              <p className="mt-1">
                <a href={`tel:${phoneToTel(settings.phone)}`} className="link tabular-nums">
                  {settings.phone}
                </a>
              </p>
            </div>
          </Container>
        </div>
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

      {/* 4. Custom cakes – photo on the right from md up */}
      <Section cornice={quick.length > 0} labelledBy="cakes-heading">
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
            reveal={150}
            className="mx-auto hidden w-full max-w-[26rem] md:block"
          />
        </Container>
      </Section>

      {/* 5. Birthdays & workshops – salon photo on the left from md up */}
      <Section tone="petal" labelledBy="events-heading">
        <Container className="grid items-center gap-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
          <Photo
            src={PHOTOS.interiorDivani.src}
            alt={PHOTOS.interiorDivani.alt}
            sizes="(min-width: 768px) 32vw, 90vw"
            reveal={150}
            className="mx-auto hidden w-full max-w-[24rem] md:block"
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
