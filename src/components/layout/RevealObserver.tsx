"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    __shReveal?: boolean;
  }
}

/**
 * Marks [data-reveal] elements as revealed the first time they scroll into view.
 * Starts only after hydration settles so MutationObserver / IO never stamp
 * `data-revealed` onto nodes React is still hydrating (avoids SSR mismatches).
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    window.__shReveal = true;
    const root = document.documentElement;
    if (root.dataset.motion !== "on") return;

    let cancelled = false;
    let io: IntersectionObserver | null = null;
    let mo: MutationObserver | null = null;
    let debounce = 0;
    let startTimer = 0;

    const revealEl = (el: Element) => {
      (el as HTMLElement).dataset.revealed = "";
      io?.unobserve(el);
    };

    const watch = () => {
      if (!io || cancelled) return;
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((el) => io!.observe(el));
    };

    const start = () => {
      if (cancelled) return;

      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            // Reveal when in view, or when already scrolled past (page opened lower down).
            if (!e.isIntersecting && e.boundingClientRect.bottom > 0) continue;
            revealEl(e.target);
          }
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
      );

      watch();

      mo = new MutationObserver(() => {
        window.clearTimeout(debounce);
        debounce = window.setTimeout(watch, 80);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    };

    // Two frames + a beat: layout + hydration of streamed client islands finish first.
    startTimer = window.setTimeout(() => {
      requestAnimationFrame(() => requestAnimationFrame(start));
    }, 120);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      window.clearTimeout(debounce);
      io?.disconnect();
      mo?.disconnect();
    };
  }, [pathname]);

  return null;
}
