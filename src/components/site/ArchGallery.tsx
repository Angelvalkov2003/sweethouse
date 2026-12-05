import { ArchImage } from "@/components/ui/ArchImage";
import type { GalleryPhoto } from "@/lib/data/public";
import { reveal } from "@/lib/reveal";

/** Gallery of arches; every second column sits lower, like arches along a wall. */
export function ArchGallery({ photos, limit = 8 }: { photos: GalleryPhoto[]; limit?: number }) {
  const items = photos.slice(0, limit);
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 md:gap-x-6">
      {items.map((p, i) => (
        <li key={`${p.src}-${i}`} className={i % 2 === 1 ? "translate-y-8 md:translate-y-12" : ""} {...reveal("up", (i % 4) * 110)}>
          <ArchImage src={p.src} alt={p.alt} ratio="3 / 4.2" sizes="(min-width: 768px) 25vw, 50vw" />
        </li>
      ))}
    </ul>
  );
}
