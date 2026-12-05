"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    __shReveal?: boolean;
  }
}

/** Marks [data-reveal] elements as revealed the first time they scroll into view. */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    window.__shReveal = true;
    const root = document.documentElement;
    if (root.dataset.motion !== "on") return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // Reveal when in view, or when already scrolled past (page opened lower down).
          if (!e.isIntersecting && e.boundingClientRect.bottom > 0) continue;
          (e.target as HTMLElement).dataset.revealed = "";
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );

    const watch = () =>
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((el) => io.observe(el));
    watch();

    // Content that streams in or appears later (client navigation, lists) gets observed too.
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
