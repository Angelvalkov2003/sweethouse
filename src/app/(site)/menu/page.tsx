import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bow } from "@/components/brand/Bow";
import { CategoryNav } from "@/components/menu/CategoryNav";
import { ProductCard } from "@/components/menu/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { reveal } from "@/lib/reveal";
import { ALLERGENS } from "@/config/site";
import { getMenu, getSettings } from "@/lib/data/public";
import { phoneToTel } from "@/lib/format";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Меню на сладкарницата",
  description:
    "Меню на сладкарница Sweet House – Розовата къща в Стамболийски: торти по поръчка, бенто торти, авторски десерти, сладкиши, кафе, bubble tea и напитки.",
  alternates: { canonical: "/menu" },
};

export default async function MenuPage() {
  const [menu, settings] = await Promise.all([getMenu(), getSettings()]);
  if (!settings.menu_enabled) notFound();
  const categories = (menu ?? []).filter((c) => c.products.length > 0);
  const hasSamples = categories.some((c) => c.products.some((p) => p.is_sample));

  return (
    <>
      <Container className="pb-12 pt-14 text-center md:pb-16 md:pt-24">
        <h1 className="text-display">Меню</h1>
        <Bow className="mt-6" />
        <p className="mx-auto mt-6 max-w-[52ch] text-lg leading-relaxed text-plum/90">
          Всичко се приготвя на място. Отбележи какво искаш да вземеш, а ние ще ти се обадим, за да потвърдим заявката.
        </p>
        {hasSamples && <p className="mt-3 text-small italic text-plum/65">Снимките и цените в менюто са примерни.</p>}
      </Container>

      {categories.length === 0 ? (
        <Container className="pb-24">
          <div className="panel max-w-2xl">
            <h2 className="text-h3">Менюто се подготвя.</h2>
            <p className="mt-3">
              Обади ни се на{" "}
              <a href={`tel:${phoneToTel(settings.phone)}`} className="link tabular-nums">
                {settings.phone}
              </a>{" "}
              – ще ти кажем какво има днес във витрината.
            </p>
            <div className="mt-6 flex flex-wrap gap-4">
              <ButtonLink href={`tel:${phoneToTel(settings.phone)}`}>Обади се</ButtonLink>
              <ButtonLink href="/torti-po-poruchka" variant="secondary">
                Торти по поръчка
              </ButtonLink>
            </div>
          </div>
        </Container>
      ) : (
        <>
          <CategoryNav categories={categories.map((c) => ({ slug: c.slug, name: c.name }))} />
          <Container className="pb-28 pt-6 md:pt-10">
            <div className="mx-auto max-w-[64rem]">
              {categories.map((c) => (
                <section
                  key={c.id}
                  id={c.slug}
                  aria-labelledby={`${c.slug}-h`}
                  className="scroll-mt-36 border-b border-rose/20 py-20 last-of-type:border-b-0 md:scroll-mt-40 md:py-28"
                >
                  <div className="text-center" {...reveal("up")}>
                    <h2 id={`${c.slug}-h`} className="text-[2.1rem] leading-tight md:text-[2.75rem]">
                      {c.name}
                    </h2>
                    <Bow className="mt-5" />
                    {c.description && <p className="mx-auto mt-5 max-w-[52ch] text-plum/80">{c.description}</p>}
                  </div>
                  <ul className="mt-14 flex flex-wrap justify-center gap-x-6 gap-y-14 md:gap-x-12 md:gap-y-16">
                    {c.products.map((p, i) => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        index={i}
                        ordersEnabled={settings.orders_enabled}
                        className="w-[calc(50%-0.75rem)] md:w-[calc((100%-6rem)/3)]"
                      />
                    ))}
                  </ul>
                </section>
              ))}

              <section aria-labelledby="allergens-h" className="mx-auto max-w-[44rem] border-t border-rose/30 pt-10 text-center">
                <h2 id="allergens-h" className="font-display text-h3 text-wine">
                  Алергени
                </h2>
                <p className="mx-auto mt-2 max-w-[62ch] text-small text-plum/80">
                  Отбелязваме 14-те основни алергена според законите на ЕС: {ALLERGENS.join(", ")}. Ако имаш алергия или
                  непоносимост, кажи ни при поръчката.
                </p>
              </section>
            </div>
          </Container>
        </>
      )}
    </>
  );
}
