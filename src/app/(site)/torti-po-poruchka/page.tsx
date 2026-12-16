import type { Metadata } from "next";
import { CakeOrderForm } from "@/components/forms/CakeOrderForm";
import { PhotoGallery } from "@/components/site/PhotoGallery";
import { Faq } from "@/components/site/Faq";
import { OrderSteps } from "@/components/site/OrderSteps";
import { PageIntro } from "@/components/site/PageIntro";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { PHOTOS } from "@/config/site";
import { getCakeFlavors, getCakeOccasions, getFaqs, getGallery, getSettings } from "@/lib/data/public";
import { toFormSettings } from "@/lib/form-settings";
import { reveal } from "@/lib/reveal";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Торти по поръчка в Стамболийски",
  description:
    "Торти по поръчка и бенто торти в сладкарница Sweet House – Розовата къща, Стамболийски. За рожден ден, детски празник и специален повод – близо до Пловдив и Пазарджик.",
  alternates: { canonical: "/torti-po-poruchka" },
  keywords: [
    "торти по поръчка",
    "торти по поръчка Стамболийски",
    "бенто торта",
    "детска торта",
    "торта за рожден ден",
    "сладкарница Стамболийски",
  ],
};

export default async function CustomCakesPage() {
  const [settings, faqs, gallery, occasions, flavors] = await Promise.all([
    getSettings(),
    getFaqs(),
    getGallery(),
    getCakeOccasions(),
    getCakeFlavors(),
  ]);
  const formSettings = toFormSettings(settings);
  const intro = settings.cakes_image_url
    ? { src: settings.cakes_image_url, alt: settings.cakes_title }
    : PHOTOS.tortaMiniMaus;

  return (
    <>
      <PageIntro
        title={settings.cakes_title}
        aside={
          <Photo
            src={intro.src}
            alt={intro.alt}
            sizes="(min-width: 768px) 24rem, 80vw"
            priority
            framed
            className="mx-auto w-full max-w-[18rem] md:max-w-[22rem]"
          />
        }
      >
        {settings.cakes_intro && <p className="whitespace-pre-line">{settings.cakes_intro}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href="#zayavka">Изпрати заявка</ButtonLink>
          {flavors.length > 0 && (
            <ButtonLink href="#vkusove" variant="quiet">
              Виж вкусовете
            </ButtonLink>
          )}
        </div>
      </PageIntro>

      {occasions.length > 0 && (
        <Section cornice labelledBy="occasions-h">
          <Container>
            <SectionHeading id="occasions-h" title="За какъв повод?" />
            <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 md:gap-x-12 md:gap-y-16 lg:mx-auto lg:max-w-[56rem]">
              {occasions.map((o) => (
                <li key={o.title}>
                  <Photo src={o.src} alt={o.title} sizes="(min-width: 1024px) 26rem, 45vw" />
                  <h3 className="mt-4 text-[1.375rem] leading-tight md:text-h3">{o.title}</h3>
                  {o.description && <p className="mt-1 text-small md:text-base">{o.description}</p>}
                </li>
              ))}
            </ul>
          </Container>
        </Section>
      )}

      <Section tone="petal" labelledBy="how-h">
        <Container className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <SectionHeading
            id="how-h"
            title="Как става"
            intro="Без регистрация и без плащане онлайн. Изпращаш заявка, а ние ти се обаждаме."
          />
          <OrderSteps />
        </Container>
      </Section>

      {flavors.length > 0 && <Flavors flavors={flavors} />}

      <Section cornice={flavors.length > 0} labelledBy="form-h">
        <Container>
          <div id="zayavka" className="grid scroll-mt-28 items-start gap-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16">
            <div>
              <SectionHeading
                id="form-h"
                title="Разкажи ни за тортата"
                intro={`Поръчай поне ${settings.custom_cake_lead_days} ${settings.custom_cake_lead_days === 1 ? "ден" : "дни"} предварително. Колкото повече ни кажеш, толкова по-точно ще я направим.`}
              />
              <div className="menu-card mt-10">
                <CakeOrderForm settings={formSettings} flavors={flavors.map((f) => f.name)} />
              </div>
            </div>
            <aside className="panel lg:sticky lg:top-28" aria-label="Добре е да знаеш">
              <p className="font-display text-h3 text-wine">Добре е да знаеш</p>
              {settings.cakes_tips.length > 0 && (
                <ul className="mt-4 space-y-3 text-small">
                  {settings.cakes_tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              <p className="mt-6 text-small">
                Бързаш? Обади се на{" "}
                <a href={`tel:${formSettings.tel}`} className="link tabular-nums">
                  {settings.phone}
                </a>
                .
              </p>
            </aside>
          </div>
        </Container>
      </Section>

      <Section cornice labelledBy="cake-gallery-h">
        <Container>
          <SectionHeading id="cake-gallery-h" title="Торти, които сме правили" />
          <div className="mt-12 pb-12">
            <PhotoGallery photos={gallery} />
          </div>
        </Container>
      </Section>

      {faqs.length > 0 && (
        <Section cornice labelledBy="faq-h">
          <Container className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <SectionHeading id="faq-h" title="Въпроси" />
            <Faq items={faqs} />
          </Container>
        </Section>
      )}
    </>
  );
}

/** Fillings: photos + text when any flavour has a photo; otherwise the printed-card list. */
function Flavors({ flavors }: { flavors: { name: string; description: string | null; image_url: string | null }[] }) {
  const withPhotos = flavors.some((f) => f.image_url);
  return (
    <Section id="vkusove" labelledBy="vkusove-h">
      <Container>
        <SectionHeading id="vkusove-h" title="Вкусове" intro="Избери пълнеж за тортата – ще го отбележиш и в заявката." />
        {withPhotos ? (
          <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-3 md:gap-x-12 md:gap-y-16">
            {flavors.map((f, i) => (
              <li key={f.name} className="flex flex-col items-center text-center" {...reveal("up", (i % 3) * 100)}>
                <Photo src={f.image_url} alt="" sizes="(min-width: 768px) 20rem, 45vw" className="w-full" />
                <h3 className="mt-6 font-display text-[1.2rem] leading-snug text-wine md:text-[1.35rem]">{f.name}</h3>
                {f.description && <p className="mt-2 max-w-[28ch] text-small leading-relaxed text-plum/80">{f.description}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <div className="menu-card mt-12 max-w-[60rem]">
            <ul className="grid gap-x-14 sm:grid-cols-2">
              {flavors.map((f) => (
                <li key={f.name} className="border-b border-rose/30 py-5 last:border-b-0 sm:[&:nth-last-child(2):nth-child(odd)]:border-b-0">
                  <h3 className="font-display text-[1.3rem] leading-snug text-wine">{f.name}</h3>
                  {f.description && <p className="mt-1 text-small leading-relaxed text-plum/80">{f.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </Section>
  );
}
