"use client";

import { useEffect, useRef, useState } from "react";
import { heroVideoSrc } from "@/lib/media";

/**
 * Muted looping banner video. It starts only when motion is welcome and the visitor
 * isn't saving data; the button lets anyone stop or start it (WCAG 2.2.2).
 */
export function HeroVideo({ src, poster }: { src: string; poster: string | null }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!reduce && !saveData) v.play().catch(() => {});
  }, []);

  return (
    <>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="metadata"
        poster={poster ?? undefined}
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 size-full object-cover"
      >
        <source src={heroVideoSrc(src, 960)} media="(max-width: 767px)" />
        <source src={heroVideoSrc(src, 1920)} />
      </video>
      <button
        type="button"
        onClick={() => {
          const v = ref.current;
          if (!v) return;
          if (v.paused) v.play().catch(() => {});
          else v.pause();
        }}
        className="absolute right-4 top-4 inline-flex size-11 items-center justify-center border border-rose/60 bg-white text-wine transition-colors hover:border-wine md:bottom-6 md:right-6 md:top-auto"
      >
        <span className="sr-only">{playing ? "Спри видеото" : "Пусни видеото"}</span>
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
          {playing ? (
            <path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          ) : (
            <path d="M5 3.2v9.6L12.5 8z" fill="currentColor" />
          )}
        </svg>
      </button>
    </>
  );
}
