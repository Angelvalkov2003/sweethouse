"use client";

import Link from "next/link";
import { addToCart, useCart } from "@/lib/cart";

type Props = { id: string; name: string; price_cents: number | null; unit: string };

/** One quiet button: adds one piece per click. Quantities are adjusted on the order page. */
export function AddToOrder({ id, name, price_cents, unit }: Props) {
  const inCart = useCart().find((i) => i.id === id)?.quantity ?? 0;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 sm:flex-row-reverse">
      <button
        type="button"
        onClick={() => addToCart({ id, name, price_cents, unit }, 1)}
        aria-label={inCart > 0 ? `Добави още едно: ${name}` : `Добави към поръчката: ${name}`}
        className="group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-rose/70 px-5 text-[0.95rem] font-medium tracking-[0.01em] text-wine transition-colors duration-200 hover:border-wine hover:bg-wine hover:text-white"
      >
        <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
          <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        {inCart > 0 ? "Добави още" : "Добави"}
      </button>
      <span role="status" className="text-small text-plum/80">
        {inCart > 0 && (
          <>
            <svg viewBox="0 0 16 16" className="mr-1.5 inline size-3.5 align-[-2px] text-rose" aria-hidden="true">
              <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            В поръчката: <span className="tabular-nums">{inCart}</span>
            <span aria-hidden="true"> · </span>
            <Link href="/poruchka" className="link">
              Виж поръчката
            </Link>
          </>
        )}
      </span>
    </div>
  );
}
