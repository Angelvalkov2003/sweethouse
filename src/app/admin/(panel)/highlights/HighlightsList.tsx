"use client";

import Link from "next/link";
import { SortableList } from "@/components/admin/SortableList";
import { thumb } from "@/components/admin/upload";
import { useClientValue } from "@/lib/use-client-value";
import { sofiaNow } from "@/lib/hours";
import type { Highlight } from "@/types/database";

function formatDay(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}

function status(h: Highlight, today: string | null) {
  if (!h.is_visible) return "скрит";
  if (today && h.ends_on && h.ends_on < today) return `изтекъл на ${formatDay(h.ends_on)}`;
  if (today && h.starts_on && h.starts_on > today) return `от ${formatDay(h.starts_on)}`;
  if (h.ends_on) return `до ${formatDay(h.ends_on)}`;
  return "на сайта";
}

export function HighlightsList({ highlights }: { highlights: Highlight[] }) {
  const today = useClientValue(() => sofiaNow().isoDate, null);
  return (
    <SortableList
      items={highlights}
      table="highlights"
      label="Акценти"
      className="border border-rose/70 bg-white"
      render={(h, handle) => (
        <div className="flex items-center gap-2 border-b border-rose/40 px-2 py-3 last:border-b-0">
          {handle}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumb(h.image_url, 120)} alt="" className="aspect-[4/5] w-14 shrink-0 bg-petal object-cover" />
          <Link href={`/admin/highlights/${h.id}`} className="flex min-h-14 flex-1 items-center justify-between gap-4 px-2">
            <span>
              <span className="block font-semibold text-wine">{h.title}</span>
              <span className="text-small">{status(h, today)}</span>
            </span>
            <span className="text-small underline underline-offset-4">Редактирай</span>
          </Link>
        </div>
      )}
    />
  );
}
