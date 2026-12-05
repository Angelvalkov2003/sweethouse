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
      <Container className="pb-12 pt-14 text-center md:pb-16 md:pt-24">
        <h1 className="text-display">Меню</h1>
        <Ornament className="mx-auto mt-6" />
        <p className="mx-auto mt-6 max-w-[52ch] text-lg leading-relaxed text-plum/90">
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
          <Container className="pb-24 pt-10 md:pt-16">
            <div className="menu-card mx-auto max-w-[56rem]">
              {categories.map((c) => (
                <section
                  key={c.id}
                  id={c.slug}
                  aria-labelledby={`${c.slug}-h`}
                  className="scroll-mt-36 pt-14 first:pt-2 md:scroll-mt-40 md:pt-20 md:first:pt-4"
                >
                  <div className="text-center">
                    <h2 id={`${c.slug}-h`} className="text-[2.1rem] leading-tight md:text-[2.6rem]">
                      {c.name}
                    </h2>
                    <Ornament className="mx-auto mt-4" />
                    {c.description && <p className="mx-auto mt-4 max-w-[52ch] text-plum/85">{c.description}</p>}
                  </div>
                  <ul className="mt-8 divide-y divide-rose/25">
                    {c.products.map((p) => (
                      <MenuItem key={p.id} product={p} ordersEnabled={settings.orders_enabled} />
                    ))}
                  </ul>
                </section>
              ))}

              <section aria-labelledby="allergens-h" className="mt-20 border-t border-rose/40 pt-8 text-center">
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

function MenuItem({ product: p, ordersEnabled }: { product: Product; ordersEnabled: boolean }) {
  const price = priceLabel(p.price_cents, p.price_prefix);
  // Placeholder copy of sample products is for the owner, not for visitors.
  const description = p.is_sample ? null : p.description;
  return (
    <li className="flex gap-6 py-7">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-4">
          <h3 className="font-display text-[1.35rem] leading-snug text-wine md:text-[1.5rem]">{p.name}</h3>
          <span className="leader hidden sm:block" aria-hidden="true" />
          <p
            className={`ml-auto shrink-0 text-right tabular-nums sm:ml-0 ${p.price_cents === null ? "text-small italic text-plum/75" : "font-display text-[1.3rem] text-wine"}`}
          >
            {price}
            {p.price_cents !== null && p.unit && <span className="font-sans text-small text-plum/70"> / {p.unit}</span>}
          </p>
        </div>
        {description && <p className="mt-1.5 max-w-[56ch] text-[0.98rem] leading-relaxed text-plum/80">{description}</p>}
        {(p.tags.length > 0 || p.allergens.length > 0) && (
          <p className="mt-2 text-small text-plum/75">
            {p.tags.length > 0 && <span className="font-medium text-rose">{p.tags.join(" · ")}</span>}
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

/** Small arch between two hairlines – the menu-card flourish. */
function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 16" className={`block h-4 w-[7.5rem] text-rose ${className}`} aria-hidden="true">
      <path d="M0 12h46M74 12h46" stroke="currentColor" strokeWidth="1" />
      <path d="M52 14V9a8 8 0 0 1 16 0v5" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M56 14V9.5a4 4 0 0 1 8 0V14" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
