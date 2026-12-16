"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Bow } from "@/components/brand/Bow";
import { CartBurst } from "@/components/ui/CartBurst";
import { ImageLightbox, lightboxRectFromEvent, preloadLightboxImage, type LightboxRect } from "@/components/ui/ImageLightbox";
import { Photo } from "@/components/ui/Photo";
import { addToCart, useCart } from "@/lib/cart";
import { priceLabel } from "@/lib/format";
import type { Dessert } from "@/types/database";

export function DessertsCatalog({ items }: { items: Dessert[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = items.find((d) => d.id === openId) ?? null;

  return (
    <>
      <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 md:gap-x-12 md:gap-y-16">
        {items.map((d) => (
          <li key={d.id}>
            <DessertCard dessert={d} onOpen={() => setOpenId(d.id)} />
          </li>
        ))}
      </ul>
      {open && <DessertModal dessert={open} onClose={() => setOpenId(null)} />}
    </>
  );
}

function DessertCard({ dessert: d, onOpen }: { dessert: Dessert; onOpen: () => void }) {
  const cartId = `ds:${d.id}`;
  const inCart = useCart().find((i) => i.id === cartId)?.quantity ?? 0;
  const [pop, setPop] = useState(false);
  const [photoPop, setPhotoPop] = useState(false);

  function playAdd() {
    setPop(true);
    setPhotoPop(true);
    window.setTimeout(() => setPop(false), 720);
    window.setTimeout(() => setPhotoPop(false), 700);
  }

  function add(e: MouseEvent) {
    e.stopPropagation();
    if (!d.is_orderable) return;
    addToCart({ id: cartId, name: d.name, price_cents: d.price_cents, unit: d.unit, image: d.image_url }, 1);
    playAdd();
  }

  return (
    <article className="flex flex-col items-center text-center">
      <button type="button" onClick={onOpen} className="group relative w-full text-left focus-visible:outline-none">
        <span className={`block ${photoPop ? "animate-ds-photo" : ""}`}>
          <Photo
            src={d.image_url}
            alt=""
            sizes="(min-width: 768px) 20rem, 45vw"
            className="w-full transition-[opacity] group-hover:opacity-95"
          />
        </span>
        {pop && <CartBurst />}
        <span className="sr-only">Отвори {d.name}</span>
      </button>
      <h2 className="mt-5 font-display text-[1.2rem] leading-snug text-wine md:text-[1.35rem]">
        <button type="button" onClick={onOpen} className="hover:underline hover:decoration-rose hover:underline-offset-4">
          {d.name}
        </button>
      </h2>
      {d.weight_label && <p className="mt-1 text-small text-plum/70">{d.weight_label}</p>}
      {d.price_cents != null && (
        <p className="mt-2 font-display text-[1.15rem] tabular-nums text-wine">{priceLabel(d.price_cents, d.price_prefix)}</p>
      )}
      {d.is_orderable ? (
        <button
          type="button"
          onClick={add}
          className={`relative mt-4 inline-flex min-h-11 items-center gap-2 border border-rose/70 px-4 text-sm font-medium text-wine transition-colors hover:border-wine hover:bg-wine hover:text-white ${pop ? "animate-cart-pop border-wine bg-wine text-white" : ""}`}
        >
          {pop ? "Добавено" : inCart > 0 ? "Добави още" : "Добави в количката"}
          {pop && <CartBurst />}
        </button>
      ) : (
        <button type="button" onClick={onOpen} className="link mt-4 text-sm">
          Виж повече
        </button>
      )}
    </article>
  );
}

function DessertModal({ dessert: d, onClose }: { dessert: Dessert; onClose: () => void }) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const cartId = `ds:${d.id}`;
  const inCart = useCart().find((i) => i.id === cartId)?.quantity ?? 0;
  const [pop, setPop] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [fromRect, setFromRect] = useState<LightboxRect | null>(null);

  // Warm the full-size photo as soon as the card opens, so "Увеличи" is instant.
  useEffect(() => {
    if (d.image_url) void preloadLightboxImage(d.image_url);
  }, [d.image_url]);

  useEffect(() => {
    if (lightbox) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose, lightbox]);

  function add() {
    addToCart({ id: cartId, name: d.name, price_cents: d.price_cents, unit: d.unit, image: d.image_url }, 1);
    setPop(true);
    window.setTimeout(() => setPop(false), 720);
  }

  return (
    <div className="ds-modal-shell" role="presentation">
      <button type="button" className="ds-modal-backdrop" aria-label="Затвори" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="ds-modal">
        <button ref={closeRef} type="button" onClick={onClose} className="ds-modal__close" aria-label="Затвори">
          <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
            <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>

        <div className="ds-modal__main">
          <div className={`ds-modal__media ${pop ? "animate-ds-photo" : ""}`}>
            <button
              type="button"
              className="ds-modal__photo-btn"
              onClick={(e) => {
                setFromRect(lightboxRectFromEvent(e.currentTarget));
                setLightbox(true);
              }}
              aria-label={`Отвори снимката на цял екран: ${d.name}`}
              disabled={!d.image_url}
            >
              <Photo src={d.image_url} alt="" sizes="(min-width: 768px) 24rem, 42vw" framed className="w-full" />
              <span className="ds-modal__zoom-hint" aria-hidden="true">
                Увеличи
              </span>
            </button>
          </div>

          <div className="ds-modal__body">
            {(d.weight_label || d.unit) && (
              <p className="ds-modal__meta">
                {d.weight_label && <span>{d.weight_label}</span>}
                {d.weight_label && d.unit && <span className="ds-modal__meta-dot" aria-hidden="true"> · </span>}
                {d.unit && <span>{d.unit}</span>}
              </p>
            )}

            <h2 id={titleId} className="ds-modal__title">
              {d.name}
            </h2>
            <Bow align="left" className="mt-3 md:mt-4" />

            {d.price_cents != null ? (
              <p className="ds-modal__price">{priceLabel(d.price_cents, d.price_prefix)}</p>
            ) : (
              <p className="mt-4 text-plum/80">Цена при запитване</p>
            )}

            {d.description && <p className="ds-modal__desc">{d.description}</p>}

            {d.allergens.length > 0 && (
              <div className="ds-modal__allergens">
                <p className="text-small font-semibold text-wine">Алергени</p>
                <p className="mt-1 text-small text-plum/80">{d.allergens.join(", ")}</p>
              </div>
            )}
          </div>
        </div>

        <div className="ds-modal__cta">
          {d.is_orderable ? (
            <button
              type="button"
              onClick={add}
              className={`ds-modal__add ${pop ? "animate-cart-pop" : ""}`}
            >
              <span className="ds-modal__shine" aria-hidden="true" />
              {inCart > 0 && (
                <span className={`ds-modal__bubble ${pop ? "ds-modal__bubble--pop" : ""}`} aria-hidden="true">
                  {inCart}
                </span>
              )}
              <span className="sr-only">{inCart > 0 ? `, ${inCart} в поръчката` : ""}</span>
              {pop ? "Добавено" : "Добави в количката"}
              {pop && <CartBurst />}
            </button>
          ) : (
            <p className="text-center text-small text-plum/70">В момента не се поръчва онлайн.</p>
          )}
        </div>
      </div>

      {d.image_url && (
        <ImageLightbox
          images={[{ src: d.image_url, alt: d.name }]}
          index={lightbox ? 0 : null}
          fromRect={fromRect}
          onClose={() => {
            setLightbox(false);
            setFromRect(null);
          }}
        />
      )}
    </div>
  );
}
