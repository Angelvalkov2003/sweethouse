import { reveal as revealProps } from "@/lib/reveal";
import { SmartImage } from "./SmartImage";

type PhotoProps = {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Thin rose line around the photo with a white margin, like a mounted print. */
  framed?: boolean;
  /** Play the one-off "unveil" animation on load (hero only). */
  animate?: boolean;
  /** Unveil when it scrolls into view (delay in ms, or true for none). */
  reveal?: boolean | number;
  className?: string;
};

/**
 * Every photo on the site is a plain 4:5 portrait – the format the shop already shoots
 * for Instagram. The cakes themselves are richly decorated, so the frame stays quiet.
 */
export function Photo({ src, alt, sizes, priority = false, framed = false, animate = false, reveal, className = "" }: PhotoProps) {
  const rv = reveal === undefined || reveal === false ? {} : revealProps("unveil", typeof reveal === "number" ? reveal : 0);
  const inner = (
    <div className={`relative aspect-[4/5] overflow-hidden bg-petal ${animate ? "animate-unveil" : ""}`}>
      {src ? (
        <SmartImage src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <PhotoPlaceholder />
      )}
    </div>
  );

  return (
    <div className={`${framed ? "border border-rose/50 p-2.5 md:p-3" : ""} ${className}`} {...rv}>
      {inner}
    </div>
  );
}

/** Placeholder when there is no photo yet: the logo on petal. */
export function PhotoPlaceholder() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-[18%]" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-primary.svg" alt="" className="h-auto max-h-full w-full max-w-40 opacity-80" />
    </div>
  );
}
