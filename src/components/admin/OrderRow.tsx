import Link from "next/link";
import { formatDate, formatTime, orderNumber, phoneToTel } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_TYPE_LABELS, type Order } from "@/types/database";
import { StatusPill } from "./layout";

export function OrderRow({ order: o }: { order: Order }) {
  return (
    <li className="flex items-center gap-3 border-b border-rose/50 bg-white px-4 py-3 last:border-b-0">
      <Link href={`/admin/orders/${o.id}`} className="min-w-0 flex-1 py-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-semibold text-wine tabular-nums">{orderNumber(o.id)}</span>
          <span className="text-small">· {ORDER_TYPE_LABELS[o.type]}</span>
          <StatusPill status={o.status} label={ORDER_STATUS_LABELS[o.status]} />
        </span>
        <span className="mt-0.5 block truncate text-small">
          {o.customer_name}
          {o.pickup_date && ` · ${formatDate(o.pickup_date)}${o.pickup_time ? `, ${formatTime(o.pickup_time)}` : ""}`}
        </span>
      </Link>
      <a
        href={`tel:${phoneToTel(o.phone)}`}
        className="inline-flex min-h-11 shrink-0 items-center rounded-ui border border-wine px-3 text-small font-semibold text-wine"
        aria-label={`Обади се на ${o.customer_name}`}
      >
        Обади се
      </a>
    </li>
  );
}
