import type { Metadata } from "next";
import { Bow } from "@/components/brand/Bow";
import { AddToOrder } from "@/components/menu/AddToOrder";
import { CategoryNav } from "@/components/menu/CategoryNav";
import { SmartImage } from "@/components/ui/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
import { reveal } from "@/lib/reveal";
import { ALLERGENS } from "@/config/site";
import { getMenu, getSettings } from "@/lib/data/public";
import { phoneToTel, priceLabel } from "@/lib/format";
import type { Product } from "@/types/database";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Меню",
  description:
    "Менюто на Sweet House – Розовата къща в Стамболийски: торти по поръчка, бенто торти, авторски десерти, сладкиши, кафе, bubble tea и освежаващи напитки.",
  alternates: { canonical: "/menu" },
};

export default async function MenuPage() {
  const [menu, settings] = await Promise.all([getMenu(), getSettings()]);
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
                      <MenuItem key={p.id} product={p} index={i} ordersEnabled={settings.orders_enabled} />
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

/** One dish: a square photo, the name, a hairline and the price – centred like a card in a pâtisserie window. */
function MenuItem({ product: p, index, ordersEnabled }: { product: Product; index: number; ordersEnabled: boolean }) {
  const price = priceLabel(p.price_cents, p.price_prefix);
  // Placeholder copy of sample products is for the owner, not for visitors.
  const description = p.is_sample ? null : p.description;
  return (
    <li
      className="flex w-[calc(50%-0.75rem)] flex-col items-center text-center md:w-[calc((100%-6rem)/3)]"
      {...reveal("up", (index % 3) * 120)}
    >
      <div className="relative aspect-square w-full overflow-hidden bg-petal">
        {p.image_url && (
          <SmartImage src={p.image_url} alt={p.name} fill sizes="(min-width: 768px) 20rem, 45vw" className="object-cover" />
        )}
      </div>
      <h3 className="mt-6 font-display text-[1.2rem] leading-snug text-wine md:text-[1.45rem]">{p.name}</h3>
      <span className="mt-3 h-px w-8 bg-rose/60" aria-hidden="true" />
      <p className={`mt-3 tabular-nums ${p.price_cents === null ? "text-small italic text-plum/75" : "font-display text-[1.2rem] text-wine md:text-[1.3rem]"}`}>
        {price}
        {p.price_cents !== null && p.unit && <span className="font-sans text-small text-plum/65"> / {p.unit}</span>}
      </p>
      {description && <p className="mt-2 max-w-[30ch] text-small leading-relaxed text-plum/80">{description}</p>}
      {(p.tags.length > 0 || p.allergens.length > 0) && (
        <p className="mt-2 max-w-[30ch] text-[0.85rem] text-plum/70">
          {p.tags.length > 0 && <span className="font-medium text-rose">{p.tags.join(" · ")}</span>}
          {p.tags.length > 0 && p.allergens.length > 0 && <span aria-hidden="true"> · </span>}
          {p.allergens.length > 0 && <span>Алергени: {p.allergens.join(", ")}</span>}
        </p>
      )}
      {p.is_orderable && ordersEnabled && (
        <AddToOrder id={p.id} name={p.name} price_cents={p.price_cents} unit={p.unit} />
      )}
    </li>
  );
}
