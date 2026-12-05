import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AdminNav";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { OrderRow } from "@/components/admin/OrderRow";
import { requireAdmin } from "@/lib/auth/session";
import { getOrders, type OrderFilters } from "@/lib/data/admin";
import { ORDER_STATUS_LABELS, ORDER_STATUSES, ORDER_TYPE_LABELS, type OrderStatus, type OrderType } from "@/types/database";

export const metadata: Metadata = { title: "Заявки" };

type Search = { status?: string; type?: string; date?: string };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = (sp.status && (["active", "all", ...ORDER_STATUSES] as string[]).includes(sp.status) ? sp.status : "active") as OrderFilters["status"];
  const type = (sp.type && ["menu", "custom_cake", "event"].includes(sp.type) ? sp.type : "all") as OrderType | "all";
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : undefined;
  const orders = await getOrders({ status, type, date });

  const quick = [
    { value: "active", label: "Активни" },
    { value: "new", label: "Нови" },
    { value: "all", label: "Всички" },
  ];

  return (
    <AdminPage title="Заявки">
      <AutoRefresh />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Бърз филтър">
        {quick.map((q) => (
          <Link
            key={q.value}
            href={`/admin/orders?status=${q.value}${type !== "all" ? `&type=${type}` : ""}${date ? `&date=${date}` : ""}`}
            aria-current={status === q.value ? "true" : undefined}
            className="inline-flex min-h-11 items-center rounded-full border border-wine px-4 text-small font-semibold text-wine aria-[current=true]:bg-wine aria-[current=true]:text-white"
          >
            {q.label}
          </Link>
        ))}
      </div>

      <form method="get" className="mb-6 grid gap-3 border border-rose/70 bg-white p-4 sm:grid-cols-4 sm:items-end">
        <label className="text-small font-medium">
          Статус
          <select name="status" defaultValue={status} className="mt-1 block min-h-11 w-full rounded-ui border border-plum/40 bg-white px-3">
            <option value="active">Активни</option>
            <option value="all">Всички</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {ORDER_STATUS_LABELS[s as OrderStatus]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-small font-medium">
          Вид
          <select name="type" defaultValue={type} className="mt-1 block min-h-11 w-full rounded-ui border border-plum/40 bg-white px-3">
            <option value="all">Всички</option>
            {(Object.keys(ORDER_TYPE_LABELS) as OrderType[]).map((t) => (
              <option key={t} value={t}>
                {ORDER_TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-small font-medium">
          Дата за вземане
          <input type="date" name="date" defaultValue={date} className="mt-1 block min-h-11 w-full rounded-ui border border-plum/40 bg-white px-3" />
        </label>
        <div className="flex gap-3">
          <button type="submit" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-ui bg-wine px-4 font-semibold text-white">
            Филтрирай
          </button>
          <Link href="/admin/orders" className="inline-flex min-h-11 items-center text-small underline underline-offset-4">
            Изчисти
          </Link>
        </div>
      </form>

      {orders === null ? null : orders.length === 0 ? (
        <EmptyState title="Няма заявки по тези филтри">Смени филтъра или изчакай – списъкът се опреснява на всяка минута.</EmptyState>
      ) : (
        <ul className="border border-rose/70">{orders.map((o) => <OrderRow key={o.id} order={o} />)}</ul>
      )}
    </AdminPage>
  );
}
