"use client";

import Link from "next/link";
import { SortableList } from "@/components/admin/SortableList";
import { thumb } from "@/components/admin/upload";
import { formatPrice } from "@/lib/format";
import type { Dessert } from "@/types/database";

export function DessertsList({ desserts }: { desserts: Dessert[] }) {
  return (
    <SortableList
      items={desserts}
      table="desserts"
      label="Десерти"
      className="border border-rose/70 bg-white"
      render={(d, handle) => (
        <div className="flex items-center gap-2 border-b border-rose/40 px-2 py-3 last:border-b-0">
          {handle}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={d.image_url ? thumb(d.image_url, 120) : "/brand/logo-primary.svg"}
            alt=""
            className="aspect-[4/5] w-14 shrink-0 bg-petal object-cover"
          />
          <Link href={`/admin/desserts/${d.id}`} className="flex min-h-14 flex-1 items-center justify-between gap-4 px-2">
            <span>
              <span className="block font-semibold text-wine">{d.name}</span>
              <span className="text-small">
                {!d.is_visible ? "скрит" : d.is_orderable ? "за поръчка" : "само преглед"}
                {d.price_cents != null && ` · ${formatPrice(d.price_cents)}`}
                {d.weight_label && ` · ${d.weight_label}`}
              </span>
            </span>
            <span className="text-small underline underline-offset-4">Редактирай</span>
          </Link>
        </div>
      )}
    />
  );
}
