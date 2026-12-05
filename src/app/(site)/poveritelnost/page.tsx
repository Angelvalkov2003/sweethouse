import type { Metadata } from "next";
import { Container } from "@/components/ui/Section";
import { SITE_NAME } from "@/config/site";
import { getSettings } from "@/lib/data/public";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Поверителност",
  description: "Как Sweet House – Розовата къща обработва личните данни от заявките на сайта.",
  alternates: { canonical: "/poveritelnost" },
};

/* DRAFT – must be reviewed by the owner (and ideally a lawyer) before launch. See README. */
export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <Container className="pb-24 pt-12 md:pt-20">
      <article className="mx-auto max-w-[44rem]">
        <h1 className="text-display">Поверителност</h1>
        <p className="mt-5 text-lg">
          Кратко и ясно: какви данни събираме през сайта, защо и колко време ги пазим.
        </p>

        <div className="prose-sweet mt-12 space-y-10 [&_h2]:text-h3">
          <section>
            <h2>Кой обработва данните</h2>
            <p className="mt-3">
              {SITE_NAME}, {s.address}. Връзка: <a className="link" href={`mailto:${s.email}`}>{s.email}</a>, телефон{" "}
              {s.phone}.
            </p>
          </section>

          <section>
            <h2>Какви данни събираме</h2>
            <p className="mt-3">
              Когато изпращаш заявка (поръчка от менюто, торта по поръчка или запитване за събитие): име, телефон, имейл
              (по желание), дата и час за вземане, подробностите за поръчката, бележката ти и снимките-вдъхновение, ако
              качиш такива. Пазим и съкратен еднопосочен хеш на IP адреса, за да спираме злоупотреби – от него не може да
              се възстанови самият адрес.
            </p>
          </section>

          <section>
            <h2>Защо</h2>
            <p className="mt-3">
              Само за да изпълним заявката: да ти се обадим, да уточним детайлите и да приготвим поръчката. Основание:
              твоето съгласие и предприемане на стъпки по твое искане преди договор (чл. 6, ал. 1, б. „а“ и „б“ от GDPR).
              Не изпращаме реклами и не продаваме данни.
            </p>
          </section>

          <section>
            <h2>Колко време</h2>
            <p className="mt-3">
              Заявките пазим до 12 месеца след датата на вземане, освен ако закон не изисква по-дълъг срок. Снимките-
              вдъхновение изтриваме заедно със заявката.
            </p>
          </section>

          <section>
            <h2>Кой друг ги вижда</h2>
            <p className="mt-3">
              Ползваме доставчици, които обработват данните от наше име: Supabase (база данни, ЕС), Cloudinary (снимки),
              Resend (имейли) и Vercel (хостинг). На страницата „Контакти“ и в началото е вградена карта на Google Maps, която може да използва бисквитки на Google.
              Статистиката на посещенията (Vercel Analytics) не ползва бисквитки и не събира лични данни.
            </p>
          </section>

          <section>
            <h2>Твоите права</h2>
            <p className="mt-3">
              Можеш да поискаш достъп до данните си, поправка или изтриване, както и да оттеглиш съгласието си – пиши ни
              на <a className="link" href={`mailto:${s.email}`}>{s.email}</a>. Имаш право на жалба до Комисията за
              защита на личните данни (cpdp.bg).
            </p>
          </section>

          <section>
            <h2>Бисквитки</h2>
            <p className="mt-3">
              Сайтът не слага рекламни бисквитки. В браузъра ти пазим само списъка „Моята поръчка“ и дали си затворил
              лентата с промоцията (localStorage) – те не напускат устройството ти, докато не изпратиш заявка.
            </p>
          </section>
        </div>
      </article>
    </Container>
  );
}
