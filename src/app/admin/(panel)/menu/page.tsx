import type { Metadata } from "next";
import Link from "next/link";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { DeleteButton } from "@/components/admin/ui";
import { buttonClass } from "@/components/ui/Button";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminCategories, getAdminProducts } from "@/lib/data/admin";
import { deleteAllSamples } from "../../actions/menu";
import { MenuManager } from "./MenuManager";

export const metadata: Metadata = { title: "Меню" };

export default async function AdminMenuPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const [{ error }, categories, products] = await Promise.all([searchParams, getAdminCategories(), getAdminProducts()]);
  const samples = (products ?? []).filter((p) => p.is_sample).length;

  return (
    <AdminPage
      title="Меню"
      actions={
        categories && categories.length > 0 ? (
          <Link href="/admin/menu/products/new" className={buttonClass("primary")}>
            Нов продукт
          </Link>
        ) : null
      }
    >
      {error === "category-not-empty" && (
        <p role="alert" className="mb-6 border-l-4 border-wine bg-white px-4 py-3 font-medium text-wine">
          Категорията има продукти. Премести ги или ги изтрий, преди да изтриеш категорията.
        </p>
      )}
      {samples > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-l-4 border-rose bg-white px-4 py-3">
          <p>
            Имаш {samples} {samples === 1 ? "примерен продукт" : "примерни продукта"} – редактирай ги или ги изтрий.
          </p>
          <DeleteButton action={deleteAllSamples} label="Изтрий примерните" confirmText={`Ще изтрием ${samples} примерни продукта.`} />
        </div>
      )}
      {categories === null || products === null ? (
        <EmptyState title="Менюто се управлява след настройка на Supabase." />
      ) : (
        <MenuManager categories={categories} products={products} />
      )}
    </AdminPage>
  );
}
