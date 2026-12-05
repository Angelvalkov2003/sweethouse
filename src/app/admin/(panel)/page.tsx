import type { Metadata } from "next";
import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AdminNav";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { OrderRow } from "@/components/admin/OrderRow";
import { buttonClass } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth/session";
import { getOrders, getSampleCount, getUpcomingPickups } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Табло" };

export default async function DashboardPage() {
  await requireAdmin();
  const [newOrders, pickups, samples] = await Promise.all([getOrders({ status: "new" }), getUpcomingPickups(), getSampleCount()]);

  return (
    <AdminPage title="Табло">
      <AutoRefresh />
      {samples > 0 && (
        <div className="mb-6 border-l-4 border-rose bg-white px-4 py-3">
          Имаш {samples} {samples === 1 ? "примерен продукт" : "примерни продукта"} – редактирай ги или ги изтрий.{" "}
          <Link href="/admin/menu" className="link">
            Към менюто
          </Link>
        </div>
      )}

      <div className="grid gap-8">
        <section aria-labelledby="new-h">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 id="new-h" className="text-h3">
              Нови заявки {newOrders && newOrders.length > 0 && <span className="tabular-nums">({newOrders.length})</span>}
            </h2>
            <Link href="/admin/orders" className="link text-small">
              Всички заявки
            </Link>
          </div>
          {newOrders === null ? null : newOrders.length === 0 ? (
            <EmptyState title="Няма нови заявки">Новите заявки от сайта ще се появят тук. Страницата се опреснява сама.</EmptyState>
          ) : (
            <ul className="border border-rose/70">{newOrders.map((o) => <OrderRow key={o.id} order={o} />)}</ul>
          )}
        </section>

        {pickups && (
          <>
            <section aria-labelledby="today-h">
              <h2 id="today-h" className="mb-3 text-h3">
                За днес
              </h2>
              {pickups.today.length === 0 ? (
                <p className="text-small">Няма заявки за вземане днес.</p>
              ) : (
                <ul className="border border-rose/70">{pickups.today.map((o) => <OrderRow key={o.id} order={o} />)}</ul>
              )}
            </section>
            <section aria-labelledby="tomorrow-h">
              <h2 id="tomorrow-h" className="mb-3 text-h3">
                За утре
              </h2>
              {pickups.tomorrow.length === 0 ? (
                <p className="text-small">Няма заявки за утре.</p>
              ) : (
                <ul className="border border-rose/70">{pickups.tomorrow.map((o) => <OrderRow key={o.id} order={o} />)}</ul>
              )}
            </section>
          </>
        )}

        <section aria-labelledby="quick-h">
          <h2 id="quick-h" className="mb-3 text-h3">
            Бързи връзки
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/admin/menu/products/new" className={buttonClass("secondary")}>
              Нов продукт
            </Link>
            <Link href="/admin/events/new" className={buttonClass("secondary")}>
              Ново събитие
            </Link>
            <Link href="/admin/gallery" className={buttonClass("secondary")}>
              Качи снимки
            </Link>
            <Link href="/admin/settings" className={buttonClass("secondary")}>
              Промоция и работно време
            </Link>
          </div>
        </section>
      </div>
    </AdminPage>
  );
}
