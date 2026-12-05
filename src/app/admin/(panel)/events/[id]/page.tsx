import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminEvent } from "@/lib/data/admin";
import { isSupabaseConfigured } from "@/lib/server-env";
import { deleteEvent } from "../../../actions/content";
import { EventForm } from "./EventForm";

export const metadata: Metadata = { title: "Събитие" };

export default async function AdminEventPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const back = { href: "/admin/events", label: "Назад към събитията" };
  if (!isSupabaseConfigured) {
    return (
      <AdminPage title="Събитие" back={back}>
        <EmptyState title="Събитията се управляват след настройка на Supabase." />
      </AdminPage>
    );
  }
  if (id === "new") {
    return (
      <AdminPage title="Ново събитие" back={back}>
        <EventForm />
      </AdminPage>
    );
  }
  const event = await getAdminEvent(id);
  if (!event) notFound();
  return (
    <AdminPage title={event.title} back={back}>
      <EventForm key={event.updated_at} event={event} />
      <div className="mt-10 flex justify-end border-t border-rose/50 pt-4">
        <DeleteButton action={deleteEvent} hidden={{ id: event.id }} label="Изтрий събитието" />
      </div>
    </AdminPage>
  );
}
