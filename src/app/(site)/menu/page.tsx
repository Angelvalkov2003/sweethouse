import type { Metadata } from "next";
import { AddToOrder } from "@/components/menu/AddToOrder";
import { CategoryNav } from "@/components/menu/CategoryNav";
import { SmartImage } from "@/components/ui/SmartImage";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Section";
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

  return (
    <>
      <Container className="pb-10 pt-12 md:pb-14 md:pt-20">
        <h1 className="text-display">Меню</h1>
        <p className="mt-5 max-w-[56ch] text-lg">
          Всичко се приготвя на място. Отбележи какво искаш да вземеш, а ние ще ти се обадим, за да потвърдим заявката.
        </p>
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
          <Container className="pb-24 pt-4">
            <div className="mx-auto max-w-[52rem]">
              {categories.map((c) => (
                <section key={c.id} id={c.slug} aria-labelledby={`${c.slug}-h`} className="scroll-mt-36 pt-14 md:scroll-mt-40">
                  <h2 id={`${c.slug}-h`} className="text-h2">
                    {c.name}
                  </h2>
                  {c.description && <p className="mt-2 max-w-[56ch]">{c.description}</p>}
                  <div className="cornice mt-6" aria-hidden="true" />
                  <ul className="divide-y divide-rose/40">
                    {c.products.map((p) => (
                      <MenuItem key={p.id} product={p} ordersEnabled={settings.orders_enabled} />
                    ))}
                  </ul>
                </section>
              ))}

              <section aria-labelledby="allergens-h" className="mt-20 border-t border-rose pt-8">
                <h2 id="allergens-h" className="font-display text-h3 text-wine">
                  Алергени
                </h2>
                <p className="mt-2 max-w-[62ch] text-small">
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

function MenuItem({ product: p, ordersEnabled }: { product: Product; ordersEnabled: boolean }) {
  const price = priceLabel(p.price_cents, p.price_prefix);
  return (
    <li className="flex gap-5 py-6">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <h3 className="font-display text-[1.375rem] leading-snug text-wine">{p.name}</h3>
          <span className="leader hidden sm:block" aria-hidden="true" />
          <p className={`ml-auto shrink-0 text-right tabular-nums sm:ml-0 ${p.price_cents === null ? "text-small" : "font-semibold"}`}>
            {price}
            {p.price_cents !== null && p.unit && <span className="font-normal text-plum/80"> / {p.unit}</span>}
          </p>
        </div>
        {p.description && <p className="mt-1 max-w-[56ch]">{p.description}</p>}
        {(p.tags.length > 0 || p.allergens.length > 0) && (
          <p className="mt-2 text-small">
            {p.tags.length > 0 && <span className="font-semibold text-wine">{p.tags.join(" · ")}</span>}
            {p.tags.length > 0 && p.allergens.length > 0 && <span aria-hidden="true"> · </span>}
            {p.allergens.length > 0 && <span>Алергени: {p.allergens.join(", ")}</span>}
          </p>
        )}
        {p.is_orderable && ordersEnabled && (
          <AddToOrder id={p.id} name={p.name} price_cents={p.price_cents} unit={p.unit} />
        )}
      </div>
      {p.image_url && (
        <div className="arch relative w-24 shrink-0 self-start bg-blush sm:w-28" style={{ aspectRatio: "3 / 4" }}>
          <SmartImage src={p.image_url} alt={p.name} fill sizes="112px" className="object-cover" />
        </div>
      )}
    </li>
  );
}
