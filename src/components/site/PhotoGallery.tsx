import { Photo } from "@/components/ui/Photo";
import type { GalleryPhoto } from "@/lib/data/public";
import { reveal } from "@/lib/reveal";

/** Square photos, at most three to a row, with plenty of white between them. */
export function PhotoGallery({ photos, limit = 6 }: { photos: GalleryPhoto[]; limit?: number }) {
  const items = photos.slice(0, limit);
  return (
    <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 md:gap-10">
      {items.map((p, i) => (
        <li key={`${p.src}-${i}`} {...reveal("up", (i % 3) * 120)}>
          <Photo src={p.src} alt={p.alt} sizes="(min-width: 768px) 30vw, 50vw" />
        </li>
      ))}
    </ul>
  );
}
