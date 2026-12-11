import type { Metadata } from "next";
import Link from "next/link";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { buttonClass } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminHighlights } from "@/lib/data/admin";
import { HighlightsList } from "./HighlightsList";

export const metadata: Metadata = { title: "Акценти" };

export default async function AdminHighlightsPage() {
  await requireAdmin();
  const highlights = await getAdminHighlights();
  return (
    <AdminPage
      title="Акценти"
      actions={
        highlights !== null && (
          <Link href="/admin/highlights/new" className={buttonClass("primary")}>
            Нов акцент
          </Link>
        )
      }
    >
      {highlights === null ? (
        <EmptyState title="Акцентите се управляват след настройка на Supabase.">
          Дотогава началната страница показва коледните изделия от папка public/images.
        </EmptyState>
      ) : highlights.length === 0 ? (
        <EmptyState title="Няма акценти">
          Добави торта на седмицата, сезонен десерт или новост – показват се в слайдъра под банера на началната страница.
          Без акценти слайдърът не се показва.
        </EmptyState>
      ) : (
        <>
          <p className="mb-3 text-small">
            Показват се в слайдъра под банера, в този ред – влачи, за да ги подредиш. Новите застават първи.
          </p>
          <HighlightsList highlights={highlights} />
        </>
      )}
    </AdminPage>
  );
}
