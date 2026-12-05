import { reveal as revealProps } from "@/lib/reveal";
import { SmartImage } from "./SmartImage";

type ArchImageProps = {
  src: string | null;
  alt: string;
  /** CSS aspect ratio of the arch, e.g. "3 / 4" */
  ratio?: string;
  sizes: string;
  priority?: boolean;
  /** Double moulding line around the arch (hero and feature images). */
  framed?: boolean;
  /** Play the one-off "arch opens" animation (hero only). */
  animate?: boolean;
  /** Open the arch when it scrolls into view (delay in ms, or true for none). */
  reveal?: boolean | number;
  className?: string;
};

/** The signature shape of the site: a photo inside a round-topped arch. */
export function ArchImage({
  src,
  alt,
  ratio = "3 / 4",
  sizes,
  priority = false,
  framed = false,
  animate = false,
  reveal,
  className = "",
}: ArchImageProps) {
  const rv = reveal === undefined || reveal === false ? {} : revealProps("arch", typeof reveal === "number" ? reveal : 0);
  const inner = (
    <div
      className={`arch relative bg-blush ${animate ? "animate-arch-open" : ""}`}
      style={{ aspectRatio: ratio }}
    >
      {src ? (
        <SmartImage
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      ) : (
        <ArchPlaceholder />
      )}
    </div>
  );

  if (!framed)
    return (
      <div className={className} {...rv}>
        {inner}
      </div>
    );
  return (
    <div className={`arch-frame ${className}`} {...rv}>
      <div className="arch-frame-inner">{inner}</div>
    </div>
  );
}

/** Placeholder when there is no photo yet: the logo on blush. */
export function ArchPlaceholder() {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-[18%]" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-primary.svg" alt="" className="h-auto max-h-full w-full max-w-40 opacity-80" />
    </div>
  );
}
