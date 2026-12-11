import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminHighlight } from "@/lib/data/admin";
import { isSupabaseConfigured } from "@/lib/server-env";
import { deleteHighlight } from "../../../actions/content";
import { HighlightForm } from "./HighlightForm";

export const metadata: Metadata = { title: "Акцент" };

export default async function AdminHighlightPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const back = { href: "/admin/highlights", label: "Назад към акцентите" };
  if (!isSupabaseConfigured) {
    return (
      <AdminPage title="Акцент" back={back}>
        <EmptyState title="Акцентите се управляват след настройка на Supabase." />
      </AdminPage>
    );
  }
  if (id === "new") {
    return (
      <AdminPage title="Нов акцент" back={back}>
        <HighlightForm />
      </AdminPage>
    );
  }
  const highlight = await getAdminHighlight(id);
  if (!highlight) notFound();
  return (
    <AdminPage title={highlight.title} back={back}>
      <HighlightForm key={highlight.updated_at} highlight={highlight} />
      <div className="mt-10 flex justify-end border-t border-rose/50 pt-4">
        <DeleteButton action={deleteHighlight} hidden={{ id: highlight.id }} label="Изтрий акцента" />
      </div>
    </AdminPage>
  );
}
