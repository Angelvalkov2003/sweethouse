"use client";

import { useRef, useState } from "react";
import {
  ImageLightbox,
  lightboxRectFromEvent,
  preloadLightboxImage,
  useLightboxPreload,
  type LightboxRect,
} from "@/components/ui/ImageLightbox";
import { Photo } from "@/components/ui/Photo";
import type { GalleryPhoto } from "@/lib/data/public";
import { reveal as revealProps } from "@/lib/reveal";

type Props = {
  photos: readonly GalleryPhoto[];
  limit?: number;
  /** This photo comes first and spans both columns on phones (the "За нас" interior). */
  feature?: number;
  /** Above the fold: load eagerly, no scroll reveal. */
  priority?: boolean;
};

/**
 * 4:5 photos, at most three to a row. A tap opens the lightbox (zoom, swipe between photos);
 * the large files are fetched as the gallery nears the screen, so it opens instantly.
 */
export function PhotoGallery({ photos, limit = 6, feature, priority = false }: Props) {
  const items = photos.slice(0, limit);
  const listRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [rect, setRect] = useState<LightboxRect | null>(null);

  useLightboxPreload(
    listRef,
    items.map((p) => p.src),
  );

  return (
    <>
      <ul ref={listRef} className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 md:gap-10">
        {items.map((p, i) => {
          const isFeature = i === feature;
          return (
            <li
              key={`${p.src}-${i}`}
              className={isFeature ? "order-first col-span-2 md:order-none md:col-span-1" : ""}
              {...(priority ? {} : revealProps("up", (i % 3) * 120))}
            >
              <button
                type="button"
                className="gallery-shot group w-full text-left"
                onPointerEnter={() => void preloadLightboxImage(p.src)}
                onFocus={() => void preloadLightboxImage(p.src)}
                onClick={(e) => {
                  setRect(lightboxRectFromEvent(e.currentTarget));
                  setIndex(i);
                }}
                aria-label={p.alt ? `Отвори снимка: ${p.alt}` : "Отвори снимка на цял екран"}
              >
                <Photo
                  src={p.src}
                  alt={p.alt}
                  priority={priority}
                  sizes={isFeature ? "(min-width: 768px) 30vw, 90vw" : "(min-width: 768px) 30vw, 50vw"}
                  className="w-full"
                />
                <span className="gallery-shot__hint" aria-hidden="true">
                  Отвори
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <ImageLightbox
        images={items}
        index={index}
        onIndexChange={setIndex}
        fromRect={rect}
        onClose={() => {
          setIndex(null);
          setRect(null);
        }}
      />
    </>
  );
}
