import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminCategories, getAdminProduct } from "@/lib/data/admin";
import { deleteProduct } from "../../../../actions/menu";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Продукт" };

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ category?: string; created?: string }>;
}) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const categories = await getAdminCategories();
  const back = { href: "/admin/menu", label: "Назад към менюто" };

  if (categories === null) {
    return (
      <AdminPage title="Продукт" back={back}>
        <EmptyState title="Продуктите се управляват след настройка на Supabase." />
      </AdminPage>
    );
  }

  if (id === "new") {
    return (
      <AdminPage title="Нов продукт" back={back}>
        {categories.length === 0 ? (
          <EmptyState title="Първо създай категория." />
        ) : (
          <ProductForm categories={categories} defaultCategory={sp.category} />
        )}
      </AdminPage>
    );
  }

  const product = await getAdminProduct(id);
  if (!product) notFound();
  return (
    <AdminPage title={product.name} back={back}>
      {product.is_sample && (
        <p className="mb-6 border-l-4 border-rose bg-white px-4 py-3 text-small">
          Това е примерен продукт. Когато го запазиш, става истински.
        </p>
      )}
      <ProductForm key={product.updated_at} product={product} categories={categories} created={sp.created === "1"} />
      <div className="mt-10 flex justify-end border-t border-rose/50 pt-4">
        <DeleteButton action={deleteProduct} hidden={{ id: product.id }} label="Изтрий продукта" />
      </div>
    </AdminPage>
  );
}
