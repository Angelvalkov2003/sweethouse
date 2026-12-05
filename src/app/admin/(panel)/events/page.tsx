import type { Metadata } from "next";
import Link from "next/link";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { buttonClass } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminEvents } from "@/lib/data/admin";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Събития" };

export default async function AdminEventsPage() {
  await requireAdmin();
  const events = await getAdminEvents();
  const now = new Date().toISOString();
  return (
    <AdminPage
      title="Събития"
      actions={
        <Link href="/admin/events/new" className={buttonClass("primary")}>
          Ново събитие
        </Link>
      }
    >
      {events === null ? null : events.length === 0 ? (
        <EmptyState title="Няма събития">
          Добави работилница или тематично събитие – ще се покаже на страница „Събития“. Без събития там пише, че
          организирате рождени дни и работилници по заявка.
        </EmptyState>
      ) : (
        <ul className="border border-rose/70 bg-white">
          {events.map((e) => (
            <li key={e.id} className="border-b border-rose/40 last:border-b-0">
              <Link href={`/admin/events/${e.id}`} className="flex min-h-14 items-center justify-between gap-4 px-4 py-3">
                <span>
                  <span className="block font-semibold text-wine">{e.title}</span>
                  <span className="text-small">
                    {formatDateTime(e.starts_at)}
                    {e.starts_at < now && " · минало"}
                    {!e.is_visible && " · скрито"}
                  </span>
                </span>
                <span className="text-small underline underline-offset-4">Редактирай</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  );
}
