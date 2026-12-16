import { SmartImage } from "@/components/ui/SmartImage";
import { priceLabel } from "@/lib/format";
import { reveal } from "@/lib/reveal";
import type { Product } from "@/types/database";
import { AddToOrder } from "./AddToOrder";

/** One dish: a 4:5 photo, the name, a hairline and the price – centred like a card in a pâtisserie window. */
export function ProductCard({
  product: p,
  index,
  ordersEnabled,
  showPrice = true,
  className = "",
}: {
  product: Product;
  index: number;
  ordersEnabled: boolean;
  /** Home „за вкъщи“ showcase can hide price until ready to sell from the site. */
  showPrice?: boolean;
  className?: string;
}) {
  const price = priceLabel(p.price_cents, p.price_prefix);
  // Placeholder copy of sample products is for the owner, not for visitors.
  const description = p.is_sample ? null : p.description;
  return (
    <li className={`flex flex-col items-center text-center ${className}`} {...reveal("up", (index % 3) * 120)}>
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-petal">
        {p.image_url && (
          <SmartImage src={p.image_url} alt={p.name} fill sizes="(min-width: 768px) 20rem, 45vw" className="object-cover" />
        )}
      </div>
      <h3 className="mt-6 font-display text-[1.2rem] leading-snug text-wine md:text-[1.45rem]">{p.name}</h3>
      {showPrice && (
        <>
          <span className="mt-3 h-px w-8 bg-rose/60" aria-hidden="true" />
          <p className={`mt-3 tabular-nums ${p.price_cents === null ? "text-small italic text-plum/75" : "font-display text-[1.2rem] text-wine md:text-[1.3rem]"}`}>
            {price}
            {p.price_cents !== null && p.unit && <span className="font-sans text-small text-plum/65"> / {p.unit}</span>}
          </p>
        </>
      )}
      {description && <p className="mt-2 max-w-[30ch] text-small leading-relaxed text-plum/80">{description}</p>}
      {(p.tags.length > 0 || p.allergens.length > 0) && (
        <p className="mt-2 max-w-[30ch] text-[0.85rem] text-plum/70">
          {p.tags.length > 0 && <span className="font-medium text-rose">{p.tags.join(" · ")}</span>}
          {p.tags.length > 0 && p.allergens.length > 0 && <span aria-hidden="true"> · </span>}
          {p.allergens.length > 0 && <span>Алергени: {p.allergens.join(", ")}</span>}
        </p>
      )}
      {p.is_orderable && ordersEnabled && <AddToOrder id={p.id} name={p.name} price_cents={p.price_cents} unit={p.unit} image={p.image_url} />}
    </li>
  );
}
