import type { CSSProperties } from "react";

export type RevealVariant = "up" | "left" | "right" | "zoom" | "unveil" | "line";

/**
 * Props that make an element animate in when it scrolls into view
 * (handled by <RevealObserver /> and the [data-reveal] rules in globals.css).
 */
export function reveal(variant: RevealVariant = "up", delayMs = 0) {
  return {
    "data-reveal": variant,
    // `data-revealed` is stamped by RevealObserver on the real DOM; ignore attribute drift.
    suppressHydrationWarning: true as const,
    style: (delayMs ? { "--reveal-delay": `${delayMs}ms` } : undefined) as CSSProperties | undefined,
  };
}

/** Pre-paint script: hide reveal targets only when JS runs and motion is welcome; never strand them hidden. */
export const REVEAL_SCRIPT = `try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.dataset.motion="on";setTimeout(function(){if(!window.__shReveal)d.dataset.motion=""},4000)}}catch(e){}`;
