"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { LiquidOrderCursor } from "@/components/site/LiquidOrderCursor";
import { CartBurst } from "@/components/ui/CartBurst";
import { Photo } from "@/components/ui/Photo";
import { addToCart, useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import type { HighlightCard } from "@/lib/data/public";

/**
 * Highlights of the week/month: a row of 4:5 photos that scrolls sideways.
 * Desktop: a liquid “поръчай” blob follows the cursor only over each photo.
 * Mobile: first card gets a playful tap hint; every card has “Добави в количката”.
 */
export function HighlightsSlider({ items, label, heading }: { items: HighlightCard[]; label: string; heading: ReactNode }) {
  const trackId = useId();
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const [hintDone, setHintDone] = useState(true);

  useEffect(() => {
    try {
      setHintDone(window.sessionStorage.getItem("sh-hl-hint") === "1");
    } catch {
      setHintDone(false);
    }
  }, []);

  const dismissHint = useCallback(() => {
    setHintDone(true);
    try {
      window.sessionStorage.setItem("sh-hl-hint", "1");
    } catch {
      /* ignore */
    }
  }, []);

  const update = useCallback(() => {
    const t = track.current;
    if (!t) return;
    setEdges({ prev: t.scrollLeft > 4, next: t.scrollLeft + t.clientWidth < t.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    update();
    const t = track.current;
    if (!t) return;
    const ro = new ResizeObserver(update);
    ro.observe(t);
    return () => ro.disconnect();
  }, [update]);

  function go(dir: 1 | -1) {
    const t = track.current;
    const first = t?.firstElementChild as HTMLElement | null;
    if (!t || !first) return;
    const gap = parseFloat(getComputedStyle(t).columnGap) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollBy({ left: dir * (first.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
  }

  const scrollable = edges.prev || edges.next;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        {heading}
        {scrollable && (
          <div className="flex gap-3">
            <SlideButton label="Предишни" dir={-1} disabled={!edges.prev} controls={trackId} onClick={() => go(-1)} />
            <SlideButton label="Следващи" dir={1} disabled={!edges.next} controls={trackId} onClick={() => go(1)} />
          </div>
        )}
      </div>
      <ul
        id={trackId}
        ref={track}
        onScroll={update}
        aria-label={label}
        tabIndex={scrollable ? 0 : undefined}
        className="-mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:gap-8 sm:px-8 md:gap-10 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((h, i) => (
          <li
            key={h.id}
            className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-5rem)/3)]"
            aria-label={`${i + 1} от ${items.length}`}
            aria-roledescription="слайд"
          >
            <HighlightCardView item={h} showHint={i === 0 && !hintDone} onHintDismiss={dismissHint} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function HighlightCardView({
  item,
  showHint,
  onHintDismiss,
}: {
  item: HighlightCard;
  showHint: boolean;
  onHintDismiss: () => void;
}) {
  const cartId = `hl:${item.id}`;
  const inCart = useCart().find((i) => i.id === cartId)?.quantity ?? 0;
  const shell = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [cursorOn, setCursorOn] = useState(false);
  const [pop, setPop] = useState(false);

  function add() {
    addToCart({ id: cartId, name: item.title, price_cents: item.price_cents, unit: "бр.", image: item.src }, 1);
    onHintDismiss();
    setPop(true);
    window.setTimeout(() => setPop(false), 720);
  }

  function onMove(e: MouseEvent<HTMLDivElement>) {
    const el = shell.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (x <= 2 || y <= 2 || x >= r.width - 2 || y >= r.height - 2) {
      if (cursorOn) setCursorOn(false);
      return;
    }
    pointer.current = { x, y };
    if (!cursorOn) setCursorOn(true);
  }

  function onLeave() {
    if (cursorOn) setCursorOn(false);
  }

  return (
    <div className="flex w-full flex-col items-center text-center">
      <div
        ref={shell}
        role="button"
        tabIndex={0}
        aria-label={`Добави към поръчката: ${item.title}`}
        onClick={add}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            add();
          }
        }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className={`relative w-full cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-wine focus-visible:ring-offset-2 md:cursor-none ${showHint ? "animate-hl-nudge" : ""} ${pop ? "animate-ds-photo" : ""}`}
      >
        <Photo src={item.src} alt="" sizes="(min-width: 768px) 30vw, (min-width: 640px) 45vw, 78vw" />

        <LiquidOrderCursor active={cursorOn} pointer={pointer} popped={pop} />
        {pop && <span className="md:hidden"><CartBurst /></span>}

        {showHint && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              add();
            }}
            className="absolute inset-x-3 bottom-3 z-10 flex min-h-11 items-center justify-center gap-2 border border-wine/80 bg-white/95 px-3 text-sm font-medium text-wine shadow-[0_10px_24px_-16px_rgb(74_32_42/0.55)] md:hidden animate-hl-pulse"
          >
            <span aria-hidden="true" className="text-base">
              ↑
            </span>
            Докосни и добави в количката
          </button>
        )}
      </div>

      <h3 className="mt-6 font-display text-[1.2rem] leading-snug text-wine md:text-[1.45rem]">{item.title}</h3>
      {item.price_cents != null && (
        <>
          <span className="mt-3 h-px w-8 bg-rose/60" aria-hidden="true" />
          <p className="mt-3 font-display text-[1.2rem] tabular-nums text-wine md:text-[1.3rem]">
            {formatPrice(item.price_cents)}
          </p>
        </>
      )}
      {item.description && (
        <p className="mt-2 max-w-[30ch] text-small leading-relaxed text-plum/80 md:text-base">{item.description}</p>
      )}

      <div className="mt-5 flex flex-col items-center gap-2 md:hidden">
        <button
          type="button"
          onClick={add}
          className={`relative inline-flex min-h-11 items-center gap-2 border border-rose/70 px-5 text-[0.95rem] font-medium text-wine transition-colors hover:border-wine hover:bg-wine hover:text-white ${pop ? "animate-cart-pop border-wine bg-wine text-white" : ""}`}
        >
          {pop ? "Добавено" : inCart > 0 ? "Добави още" : "Добави в количката"}
          {pop && <CartBurst />}
        </button>
        {inCart > 0 && (
          <p className="text-[0.85rem] text-plum/80">
            В поръчката: <span className="tabular-nums">{inCart}</span>
            {" · "}
            <Link href="/poruchka" className="link">
              Виж
            </Link>
          </p>
        )}
      </div>

      <div className="mt-4 hidden md:block">
        {inCart > 0 ? (
          <p className="text-[0.85rem] text-plum/80">
            В поръчката: <span className="tabular-nums">{inCart}</span>
            {" · "}
            <Link href="/poruchka" className="link">
              Виж поръчката
            </Link>
          </p>
        ) : (
          <p className="text-[0.8rem] text-plum/55">Кликни върху снимката, за да добавиш</p>
        )}
      </div>
    </div>
  );
}

function SlideButton({
  label,
  dir,
  disabled,
  controls,
  onClick,
}: {
  label: string;
  dir: 1 | -1;
  disabled: boolean;
  controls: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-controls={controls}
      className="inline-flex size-11 items-center justify-center border border-rose/70 text-wine transition-colors hover:border-wine disabled:cursor-default disabled:opacity-35 disabled:hover:border-rose/70"
    >
      <span className="sr-only">{label}</span>
      <svg viewBox="0 0 16 16" className={`size-4 ${dir === -1 ? "rotate-180" : ""}`} aria-hidden="true">
        <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </button>
  );
}
