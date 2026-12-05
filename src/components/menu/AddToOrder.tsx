"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { addToCart, MAX_QTY, useCart } from "@/lib/cart";

type Props = { id: string; name: string; price_cents: number | null; unit: string };

/** Quantity stepper + "Добави към поръчката". */
export function AddToOrder({ id, name, price_cents, unit }: Props) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = useCart().find((i) => i.id === id)?.quantity ?? 0;

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 2200);
    return () => window.clearTimeout(t);
  }, [added]);

  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <div className="inline-flex items-center rounded-ui border border-plum/40 bg-white" role="group" aria-label={`Количество за ${name}`}>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center text-wine disabled:opacity-40"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={qty <= 1}
          aria-label="Намали количеството"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
            <path d="M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <output className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
          {qty}
        </output>
        <button
          type="button"
          className="inline-flex size-11 items-center justify-center text-wine disabled:opacity-40"
          onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
          disabled={qty >= MAX_QTY}
          aria-label="Увеличи количеството"
        >
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
            <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          addToCart({ id, name, price_cents, unit }, qty);
          setAdded(true);
          setQty(1);
        }}
        className="inline-flex min-h-11 items-center rounded-ui border border-wine px-4 font-semibold text-wine transition-colors hover:bg-wine hover:text-white"
      >
        {added ? "Добавено" : "Добави към поръчката"}
      </button>
      <span role="status" className="text-small">
        {inCart > 0 && (
          <>
            В поръчката: {inCart}.{" "}
            <Link href="/poruchka" className="link">
              Виж поръчката
            </Link>
          </>
        )}
      </span>
    </div>
  );
}
