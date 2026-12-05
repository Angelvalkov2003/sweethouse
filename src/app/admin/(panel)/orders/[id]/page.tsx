import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage, StatusPill } from "@/components/admin/layout";
import { AdminCard, DeleteButton } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth/session";
import { getOrder } from "@/lib/data/admin";
import { formatDate, formatDateTime, formatPrice, formatTime, orderNumber, phoneToTel } from "@/lib/format";
import { ORDER_STATUS_LABELS, ORDER_TYPE_LABELS } from "@/types/database";
import { deleteOrder } from "../../../actions/orders";
import { OrderStatusForm } from "./OrderStatusForm";

export const metadata: Metadata = { title: "Заявка" };

const DETAIL_LABELS: Record<string, string> = {
  occasion: "Повод",
  for_whom: "За кого / възраст",
  servings: "Брой парчета",
  flavor: "Вкус / пълнеж",
  inscription: "Надпис",
  design: "Дизайн",
  kind: "Вид събитие",
  guests: "Брой гости / деца",
  age: "Възраст",
};

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await getOrder(Number(id));
  if (!order) notFound();

  return (
    <AdminPage title={orderNumber(order.id)} back={{ href: "/admin/orders", label: "Назад към заявките" }}>
      <div className="grid gap-5">
        <AdminCard>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-xl text-wine">{ORDER_TYPE_LABELS[order.type]}</span>
            <StatusPill status={order.status} label={ORDER_STATUS_LABELS[order.status]} />
          </div>
          <p className="mt-1 text-small">Получена: {formatDateTime(order.created_at)}</p>

          <dl className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-small text-plum/80">Име</dt>
              <dd className="font-semibold">{order.customer_name}</dd>
            </div>
            <div>
              <dt className="text-small text-plum/80">Телефон</dt>
              <dd className="font-semibold tabular-nums">{order.phone}</dd>
            </div>
            {order.email && (
              <div>
                <dt className="text-small text-plum/80">Имейл</dt>
                <dd>
                  <a href={`mailto:${order.email}`} className="link break-all">
                    {order.email}
                  </a>
                </dd>
              </div>
            )}
            {order.pickup_date && (
              <div>
                <dt className="text-small text-plum/80">{order.type === "event" ? "Дата" : "Вземане"}</dt>
                <dd className="font-semibold">
                  {formatDate(order.pickup_date)}
                  {order.pickup_time && `, ${formatTime(order.pickup_time)}`}
                </dd>
              </div>
            )}
          </dl>
          <a href={`tel:${phoneToTel(order.phone)}`} className={buttonClass("primary", "mt-6 w-full sm:w-auto")}>
            Обади се на {order.customer_name.split(" ")[0]}
          </a>
        </AdminCard>

        {order.items.length > 0 && (
          <AdminCard>
            <h2 className="text-h3">Продукти</h2>
            <ul className="mt-3 divide-y divide-rose/40">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-2">
                  <span>
                    {i.quantity} × {i.name}
                  </span>
                  <span className="tabular-nums">{i.price_cents !== null ? formatPrice(i.price_cents * i.quantity) : "при запитване"}</span>
                </li>
              ))}
            </ul>
            {order.estimated_total_cents !== null && (
              <p className="mt-3 flex justify-between border-t border-rose pt-3 font-semibold">
                <span>Ориентировъчно</span>
                <span className="tabular-nums">{formatPrice(order.estimated_total_cents)}</span>
              </p>
            )}
          </AdminCard>
        )}

        {Object.keys(order.details).length > 0 && (
          <AdminCard>
            <h2 className="text-h3">Детайли</h2>
            <dl className="mt-3 grid gap-3">
              {Object.entries(order.details).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-small text-plum/80">{DETAIL_LABELS[k] ?? k}</dt>
                  <dd className="whitespace-pre-line">{String(v)}</dd>
                </div>
              ))}
            </dl>
          </AdminCard>
        )}

        {order.reference_images.length > 0 && (
          <AdminCard>
            <h2 className="text-h3">Снимки-вдъхновение</h2>
            <ul className="mt-3 flex flex-wrap gap-3">
              {order.reference_images.map((img, i) => (
                <li key={img.public_id}>
                  <a href={img.url} target="_blank" rel="noopener noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url.replace("/upload/", "/upload/c_fill,w_240,h_320,f_auto,q_auto/")}
                      alt={`Снимка ${i + 1} от клиента`}
                      className="arch h-40 w-30 object-cover"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </AdminCard>
        )}

        {order.customer_note && (
          <AdminCard>
            <h2 className="text-h3">Бележка от клиента</h2>
            <p className="mt-2 whitespace-pre-line">{order.customer_note}</p>
          </AdminCard>
        )}

        <AdminCard>
          <h2 className="text-h3">Статус и бележка</h2>
          <OrderStatusForm id={order.id} status={order.status} note={order.admin_note ?? ""} />
        </AdminCard>

        <div className="flex justify-end">
          <DeleteButton action={deleteOrder} hidden={{ id: String(order.id) }} label="Изтрий заявката" confirmText="Заявката и снимките ѝ ще бъдат изтрити." />
        </div>
      </div>
    </AdminPage>
  );
}
