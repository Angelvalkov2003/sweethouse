import type { Metadata } from "next";
import Link from "next/link";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { buttonClass } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminDesserts } from "@/lib/data/admin";
import { DessertsList } from "./DessertsList";

export const metadata: Metadata = { title: "Десерти" };

export default async function AdminDessertsPage() {
  await requireAdmin();
  const desserts = await getAdminDesserts();
  return (
    <AdminPage
      title="Нашите десерти"
      actions={
        desserts !== null && (
          <Link href="/admin/desserts/new" className={buttonClass("primary")}>
            Нов десерт
          </Link>
        )
      }
    >
      {desserts === null ? (
        <EmptyState title="Десертите се управляват след настройка на Supabase.">
          Пусни supabase/update-2026-12-16-desserts.sql в SQL Editor, после добави продукти тук.
        </EmptyState>
      ) : desserts.length === 0 ? (
        <EmptyState title="Няма десерти">
          Добави изделията за страницата „Нашите десерти“ – всяко може да се отвори в попъп и да се сложи в количката.
        </EmptyState>
      ) : (
        <>
          <p className="mb-3 text-small">Влачи за подредба. Редът е същият на публичната страница.</p>
          <DessertsList desserts={desserts} />
        </>
      )}
    </AdminPage>
  );
}
