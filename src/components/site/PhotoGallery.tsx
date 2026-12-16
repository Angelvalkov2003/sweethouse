"use client";

import { useState } from "react";
import { ImageLightbox, lightboxRectFromEvent, type LightboxRect } from "@/components/ui/ImageLightbox";
import { Photo } from "@/components/ui/Photo";
import type { GalleryPhoto } from "@/lib/data/public";
import { reveal } from "@/lib/reveal";

/** 4:5 photos, at most three to a row; click opens a zoomable FLIP lightbox. */
export function PhotoGallery({ photos, limit = 6 }: { photos: GalleryPhoto[]; limit?: number }) {
  const items = photos.slice(0, limit);
  const [active, setActive] = useState<(GalleryPhoto & { rect: LightboxRect | null }) | null>(null);

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 md:gap-10">
        {items.map((p, i) => (
          <li key={`${p.src}-${i}`} {...reveal("up", (i % 3) * 120)}>
            <button
              type="button"
              className="gallery-shot group w-full text-left"
              onClick={(e) => setActive({ ...p, rect: lightboxRectFromEvent(e.currentTarget) })}
              aria-label={p.alt ? `Отвори снимка: ${p.alt}` : "Отвори снимка на цял екран"}
            >
              <Photo src={p.src} alt={p.alt} sizes="(min-width: 768px) 30vw, 50vw" className="w-full" />
              <span className="gallery-shot__hint" aria-hidden="true">
                Отвори
              </span>
            </button>
          </li>
        ))}
      </ul>

      <ImageLightbox
        src={active?.src ?? ""}
        alt={active?.alt ?? ""}
        open={Boolean(active?.src)}
        fromRect={active?.rect}
        onClose={() => setActive(null)}
      />
    </>
  );
}
