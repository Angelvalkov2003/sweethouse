import Link from "next/link";
import { ArchGallery } from "@/components/site/ArchGallery";
import { OrderSteps } from "@/components/site/OrderSteps";
import { VisitUs } from "@/components/site/VisitUs";
import { ArchImage } from "@/components/ui/ArchImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { PHOTOS, SITE } from "@/config/site";
import { getGallery, getHomeCategories, getSettings } from "@/lib/data/public";
import { reveal } from "@/lib/reveal";

export const revalidate = 3600;

export default async function HomePage() {
  const [settings, categories, gallery] = await Promise.all([getSettings(), getHomeCategories(), getGallery()]);
  const withPhoto = categories.filter((c) => c.image_url).slice(0, 4);
  const withoutPhoto = categories.filter((c) => !withPhoto.includes(c));

  return (
    <>
      {/* 1. Hero */}
      <section aria-labelledby="hero-heading" className="overflow-hidden">
        <Container className="grid items-center gap-10 pb-20 pt-8 md:grid-cols-[1.05fr_0.95fr] md:gap-20 md:pb-32 md:pt-20">
          <div className="relative order-2 mx-auto w-full max-w-[17rem] sm:max-w-[22rem] md:max-w-[30rem]">
            <ArchImage
              src={PHOTOS.interiorVitrina.src}
              alt={PHOTOS.interiorVitrina.alt}
              ratio="3 / 4"
              sizes="(min-width: 768px) 30rem, 22rem"
              priority
              framed
              animate
            />
          </div>

          <div className="order-1">
            <h1 id="hero-heading" className="text-display motion-safe:animate-hero-drop">
              Заслужаваш торта и&nbsp;кафе.
            </h1>
            <p className="mt-7 max-w-[32rem] text-lg leading-relaxed text-plum/90 motion-safe:animate-hero-left md:text-xl md:leading-relaxed">
              Розовата къща на ул.&nbsp;„Търговска“&nbsp;78 в Стамболийски. Торти по поръчка, бенто торти, авторски
              десерти и bubble tea – всичко правим тук, на място.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 motion-safe:animate-hero-up">
              <ButtonLink href="/torti-po-poruchka#zayavka">Поръчай торта</ButtonLink>
              <ButtonLink href="/menu" variant="quiet" className="text-lg">
                Виж менюто
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* 3. What we make */}
      <Section labelledBy="make-heading">
        <Container>
          <SectionHeading
            id="make-heading"
            title="Какво правим"
            intro="Торти, десерти и сладкиши – приготвени на място, с подбрани продукти. А към тях – кафе."
          />
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {withPhoto.map((c, i) => (
              <li key={c.slug} {...reveal("up", (i % 4) * 120)}>
                <Link href={`/menu#${c.slug}`} className="group block">
                  <ArchImage
                    src={c.image_url}
                    alt=""
                    ratio="3 / 4"
                    sizes="(min-width: 768px) 22vw, 45vw"
                    priority={i < 2}
                  />
                  <span className="mt-5 block text-center font-display text-[1.375rem] leading-tight text-wine group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4 md:text-h3">
                    {c.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {withoutPhoto.length > 0 && (
            <p className="mt-10 text-lg" {...reveal("up")}>
              Още в менюто:{" "}
              {withoutPhoto.map((c, i) => (
                <span key={c.slug}>
                  <Link href={`/menu#${c.slug}`} className="link">
                    {c.name}
                  </Link>
                  {i < withoutPhoto.length - 1 && <span aria-hidden="true"> · </span>}
                </span>
              ))}
            </p>
          )}
        </Container>
      </Section>

      {/* 4. Custom cakes */}
      <Section cornice labelledBy="cakes-heading">
        <Container className="grid items-start gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
          <ArchImage
            src={PHOTOS.tortaZaiche.src}
            alt={PHOTOS.tortaZaiche.alt}
            ratio="4 / 5"
            sizes="(min-width: 768px) 40vw, 90vw"
            framed
            reveal
            className="mx-auto w-full max-w-[26rem]"
          />
          <div>
            <SectionHeading
              id="cakes-heading"
              title="Кажи ни повода&nbsp;– тортата е наша грижа."
              intro="Рожден ден, детски празник или друг специален повод. Изпрати идея, снимка или само възрастта на рожденика – останалото ще уточним заедно."
            />
            <div className="panel mt-10" {...reveal("right", 150)}>
              <OrderSteps />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" {...reveal("up", 250)}>
              <ButtonLink href="/torti-po-poruchka#zayavka">Поръчай торта</ButtonLink>
              <ButtonLink href="/torti-po-poruchka" variant="quiet">
                Повече за тортите
              </ButtonLink>
            </div>
          </div>
        </Container>
      </Section>

      {/* 5. Birthdays & workshops */}
      <Section tone="blush" labelledBy="events-heading">
        <Container className="grid items-center gap-12 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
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
          <ArchImage
            src={PHOTOS.interiorDivani.src}
            alt={PHOTOS.interiorDivani.alt}
            ratio="3 / 4"
            sizes="(min-width: 768px) 36vw, 90vw"
            reveal={150}
            className="mx-auto w-full max-w-[24rem]"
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
            <ArchGallery photos={gallery} />
          </div>
        </Container>
      </Section>

      {/* 7. Visit us */}
      <Section cornice labelledBy="visit-heading">
        <VisitUs settings={settings} />
      </Section>
    </>
  );
}
