"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Photo } from "@/components/ui/Photo";
import { formatPrice } from "@/lib/format";
import type { HighlightCard } from "@/lib/data/public";

/**
 * Highlights of the week/month: a row of 4:5 photos that scrolls sideways (swipe, trackpad
 * or the two buttons). Three to a view on desktop, with the next one peeking on phones.
 * A photo with a link opens on tap; "Виж" sits on the image like a shop-window label.
 */
export function HighlightsSlider({ items, label, heading }: { items: HighlightCard[]; label: string; heading: ReactNode }) {
  const trackId = useId();
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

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
            key={`${h.title}-${i}`}
            className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-5rem)/3)]"
            aria-label={`${i + 1} от ${items.length}`}
            aria-roledescription="слайд"
          >
            <div className="flex w-full flex-col items-center text-center">
              <div className="w-full">
                <HighlightMedia href={h.link_url} label={h.link_label || "Виж"} src={h.src} />
              </div>
              <h3 className="mt-6 font-display text-[1.2rem] leading-snug text-wine md:text-[1.45rem]">{h.title}</h3>
              {h.price_cents != null && (
                <>
                  <span className="mt-3 h-px w-8 bg-rose/60" aria-hidden="true" />
                  <p className="mt-3 font-display text-[1.2rem] tabular-nums text-wine md:text-[1.3rem]">
                    {formatPrice(h.price_cents)}
                  </p>
                </>
              )}
              {h.description && (
                <p className="mt-2 max-w-[30ch] text-small leading-relaxed text-plum/80 md:text-base">{h.description}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HighlightMedia({ href, label, src }: { href: string | null; label: string; src: string }) {
  const photo = <Photo src={src} alt="" sizes="(min-width: 768px) 30vw, (min-width: 640px) 45vw, 78vw" />;
  if (!href) return photo;

  const chip = (
    <span className="pointer-events-none absolute bottom-3 left-3 inline-flex min-h-11 items-center border border-rose/70 bg-white px-4 text-sm font-medium text-wine shadow-[0_10px_24px_-16px_rgb(74_32_42/0.55)] transition-colors group-hover:border-wine group-focus-visible:border-wine">
      {label}
    </span>
  );
  const shell = "group relative block focus-visible:outline-none";

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={shell}>
        {photo}
        {chip}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={shell}>
      {photo}
      {chip}
    </a>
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
