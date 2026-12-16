import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminDessert } from "@/lib/data/admin";
import { isSupabaseConfigured } from "@/lib/server-env";
import { deleteDessert } from "../../../actions/desserts";
import { DessertForm } from "../DessertForm";

export const metadata: Metadata = { title: "Десерт" };

export default async function AdminDessertPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const back = { href: "/admin/desserts", label: "Назад към десертите" };
  if (!isSupabaseConfigured) {
    return (
      <AdminPage title="Десерт" back={back}>
        <EmptyState title="Десертите се управляват след настройка на Supabase." />
      </AdminPage>
    );
  }
  if (id === "new") {
    return (
      <AdminPage title="Нов десерт" back={back}>
        <DessertForm />
      </AdminPage>
    );
  }
  const dessert = await getAdminDessert(id);
  if (!dessert) notFound();
  return (
    <AdminPage title={dessert.name} back={back}>
      <DessertForm key={dessert.updated_at} dessert={dessert} />
      <div className="mt-10 flex justify-end border-t border-rose/50 pt-4">
        <DeleteButton action={deleteDessert} hidden={{ id: dessert.id }} label="Изтрий десерта" />
      </div>
    </AdminPage>
  );
}
