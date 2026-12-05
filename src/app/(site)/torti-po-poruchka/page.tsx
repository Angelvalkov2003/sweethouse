import type { Metadata } from "next";
import { CakeOrderForm } from "@/components/forms/CakeOrderForm";
import { ArchGallery } from "@/components/site/ArchGallery";
import { Faq } from "@/components/site/Faq";
import { OrderSteps } from "@/components/site/OrderSteps";
import { PageIntro } from "@/components/site/PageIntro";
import { ArchImage } from "@/components/ui/ArchImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Section, SectionHeading } from "@/components/ui/Section";
import { PHOTOS } from "@/config/site";
import { getFaqs, getGallery, getSettings } from "@/lib/data/public";
import { toFormSettings } from "@/lib/form-settings";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Торти по поръчка в Стамболийски",
  description:
    "Торти по поръчка за рожден ден, детски празник и специален повод, бутикови бенто торти. Sweet House – Розовата къща в Стамболийски, близо до Пловдив и Пазарджик.",
  alternates: { canonical: "/torti-po-poruchka" },
};

const OCCASIONS = [
  { title: "Рожден ден", text: "С името, годините и вкуса, който рожденикът обича.", photo: PHOTOS.tortaOtSkapoto },
  { title: "Детски празник", text: "Любим герой, влакче или зайче – кажи ни темата.", photo: PHOTOS.tortaMiniMaus },
  { title: "Специален повод", text: "Посрещане на бебе, годишнина или празник у дома.", photo: PHOTOS.tortaZaiche },
  { title: "Бенто торта", text: "Малка бутикова торта – за подарък или просто така.", photo: PHOTOS.tortaByala },
];

export default async function CustomCakesPage() {
  const [settings, faqs, gallery] = await Promise.all([getSettings(), getFaqs(), getGallery()]);

  return (
    <>
      <PageIntro
        title="Торти по поръчка за всеки повод"
        aside={
          <ArchImage
            src={PHOTOS.tortaMiniMaus.src}
            alt={PHOTOS.tortaMiniMaus.alt}
            ratio="3 / 4"
            sizes="(min-width: 768px) 24rem, 80vw"
            priority
            framed
            className="mx-auto w-full max-w-[18rem] md:max-w-[22rem]"
          />
        }
      >
        <p>
          Кажи ни повода, а тортата е наша грижа. Правим я на място, с подбрани продукти – от идеята до последната
          перла.
        </p>
        <div className="mt-8">
          <ButtonLink href="#zayavka">Изпрати заявка</ButtonLink>
        </div>
      </PageIntro>

      <Section cornice labelledBy="occasions-h">
        <Container>
          <SectionHeading id="occasions-h" title="За какъв повод?" />
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
            {OCCASIONS.map((o) => (
              <li key={o.title}>
                <ArchImage src={o.photo.src} alt={o.photo.alt} ratio="3 / 4" sizes="(min-width: 768px) 22vw, 45vw" />
                <h3 className="mt-4 text-[1.375rem] leading-tight md:text-h3">{o.title}</h3>
                <p className="mt-1 text-small md:text-base">{o.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section tone="blush" labelledBy="how-h">
        <Container className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
          <SectionHeading
            id="how-h"
            title="Как става"
            intro="Без регистрация и без плащане онлайн. Изпращаш заявка, а ние ти се обаждаме."
          />
          <OrderSteps />
        </Container>
      </Section>

      <Section labelledBy="form-h">
        <Container>
          <div id="zayavka" className="grid scroll-mt-28 items-start gap-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-16">
            <div>
              <SectionHeading
                id="form-h"
                title="Разкажи ни за тортата"
                intro={`Поръчай поне ${settings.custom_cake_lead_days} ${settings.custom_cake_lead_days === 1 ? "ден" : "дни"} предварително. Колкото повече ни кажеш, толкова по-точно ще я направим.`}
              />
              <div className="menu-card mt-10">
                <CakeOrderForm settings={toFormSettings(settings)} />
              </div>
            </div>
            <aside className="panel lg:sticky lg:top-28" aria-label="Добре е да знаеш">
              <p className="font-display text-h3 text-wine">Добре е да знаеш</p>
              <ul className="mt-4 space-y-3 text-small">
                <li>Цената уточняваме по телефона, когато знаем размера и декорацията.</li>
                <li>Снимка за вдъхновение помага много – дори да е от телефона.</li>
                <li>Заявката е потвърдена, след като ти се обадим.</li>
              </ul>
              <p className="mt-6 text-small">
                Бързаш? Обади се на{" "}
                <a href={`tel:${toFormSettings(settings).tel}`} className="link tabular-nums">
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
            <ArchGallery photos={gallery} />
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
