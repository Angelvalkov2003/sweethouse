"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { SortableList } from "@/components/admin/SortableList";
import { DeleteButton, FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { Input, Textarea } from "@/components/ui/fields";
import { priceLabel } from "@/lib/format";
import type { Category, Product } from "@/types/database";
import { deleteCategory, duplicateProduct, saveCategory, toggleProductFlag } from "../../actions/menu";

export function MenuManager({ categories, products }: { categories: Category[]; products: Product[] }) {
  const [tab, setTab] = useState<"products" | "categories">("products");
  return (
    <div>
      <div className="mb-6 flex gap-2" role="tablist" aria-label="Меню">
        {(
          [
            ["products", "Продукти"],
            ["categories", "Категории"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className="inline-flex min-h-11 items-center rounded-full border border-wine px-4 font-semibold text-wine aria-selected:bg-wine aria-selected:text-white"
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "products" ? <ProductsTab categories={categories} products={products} /> : <CategoriesTab categories={categories} products={products} />}
    </div>
  );
}

function ProductsTab({ categories, products }: { categories: Category[]; products: Product[] }) {
  if (categories.length === 0) {
    return <p>Първо създай категория в раздела „Категории“.</p>;
  }
  return (
    <div className="space-y-10">
      <p className="text-small">Влачи продуктите за подредба. Промените се виждат на сайта веднага.</p>
      {categories.map((c) => {
        const list = products.filter((p) => p.category_id === c.id);
        return (
          <section key={c.id} aria-labelledby={`cat-${c.id}`}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <h2 id={`cat-${c.id}`} className="text-h3">
                {c.name} {!c.is_visible && <span className="font-sans text-small text-plum/80">(скрита)</span>}
              </h2>
              <Link href={`/admin/menu/products/new?category=${c.id}`} className="link text-small">
                Добави продукт
              </Link>
            </div>
            {list.length === 0 ? (
              <p className="border border-dashed border-rose bg-white/60 px-4 py-5 text-small">
                Няма продукти. <Link href={`/admin/menu/products/new?category=${c.id}`} className="link">Добави първия</Link>.
              </p>
            ) : (
              <SortableList
                items={list}
                table="products"
                label={`Продукти в ${c.name}`}
                className="border border-rose/70 bg-white"
                render={(p, handle) => <ProductRow product={p} handle={handle} />}
              />
            )}
          </section>
        );
      })}
    </div>
  );
}

function ProductRow({ product: p, handle }: { product: Product; handle: React.ReactNode }) {
  const [pending, start] = useTransition();
  const [flags, setFlags] = useState({ is_visible: p.is_visible, is_orderable: p.is_orderable, is_featured: p.is_featured });
  const flip = (flag: keyof typeof flags) => {
    const value = !flags[flag];
    setFlags((f) => ({ ...f, [flag]: value }));
    start(async () => {
      const r = await toggleProductFlag(p.id, flag, value);
      if (!r.ok) setFlags((f) => ({ ...f, [flag]: !value }));
    });
  };
  const chip = (flag: keyof typeof flags, on: string, off: string) => (
    <button
      type="button"
      onClick={() => flip(flag)}
      disabled={pending}
      aria-pressed={flags[flag]}
      className="inline-flex min-h-9 items-center rounded-full border border-plum/30 px-3 text-sm aria-pressed:border-wine aria-pressed:bg-blush aria-pressed:font-semibold"
    >
      {flags[flag] ? on : off}
    </button>
  );
  return (
    <div className="flex items-start gap-1 border-b border-rose/40 px-2 py-3 last:border-b-0">
      {handle}
      <div className="min-w-0 flex-1 pt-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <Link href={`/admin/menu/products/${p.id}`} className="font-semibold text-wine underline-offset-4 hover:underline">
            {p.name}
          </Link>
          <span className="text-small tabular-nums">{priceLabel(p.price_cents, p.price_prefix)}</span>
          {p.is_sample && <span className="rounded-full bg-blush px-2 text-sm">примерен</span>}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {chip("is_visible", "Видим", "Скрит")}
          {chip("is_orderable", "За поръчка", "Не за поръчка")}
          {chip("is_featured", "На началната", "Не е на началната")}
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end">
        <Link href={`/admin/menu/products/${p.id}`} className="inline-flex min-h-11 items-center px-2 text-small font-semibold text-wine underline underline-offset-4">
          Редактирай
        </Link>
        <form action={duplicateProduct}>
          <input type="hidden" name="id" value={p.id} />
          <button type="submit" className="inline-flex min-h-11 items-center px-2 text-small underline underline-offset-4">
            Дублирай
          </button>
        </form>
      </div>
    </div>
  );
}

function CategoriesTab({ categories, products }: { categories: Category[]; products: Product[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="space-y-8">
      {categories.length > 0 && (
        <SortableList
          items={categories}
          table="categories"
          label="Категории"
          className="border border-rose/70 bg-white"
          render={(c, handle) => (
            <div className="border-b border-rose/40 px-2 py-2 last:border-b-0">
              <div className="flex items-center gap-1">
                {handle}
                <span className="flex-1 font-semibold text-wine">
                  {c.name}
                  <span className="ml-2 font-normal text-small text-plum/80">
                    {products.filter((p) => p.category_id === c.id).length} продукта{!c.is_visible && " · скрита"}
                  </span>
                </span>
                <button
                  type="button"
                  aria-expanded={editing === c.id}
                  onClick={() => setEditing(editing === c.id ? null : c.id)}
                  className="inline-flex min-h-11 items-center px-2 text-small font-semibold text-wine underline underline-offset-4"
                >
                  {editing === c.id ? "Затвори" : "Редактирай"}
                </button>
              </div>
              {editing === c.id && (
                <div className="px-3 pb-4">
                  <CategoryForm category={c} />
                  <div className="mt-4 border-t border-rose/40 pt-3">
                    <DeleteButton action={deleteCategory} hidden={{ id: c.id }} label="Изтрий категорията" confirmText="Само празна категория може да се изтрие." />
                  </div>
                </div>
              )}
            </div>
          )}
        />
      )}
      <section aria-labelledby="new-cat-h" className="border border-rose/70 bg-white p-5">
        <h2 id="new-cat-h" className="text-h3">
          Нова категория
        </h2>
        <CategoryForm />
      </section>
    </div>
  );
}

function CategoryForm({ category }: { category?: Category }) {
  const [state, action] = useActionState<ActionState, FormData>(saveCategory, {});
  return (
    <form action={action} className="mt-4 space-y-4" key={category ? undefined : state.at}>
      {category && <input type="hidden" name="id" value={category.id} />}
      <Input label="Име" name="name" defaultValue={category?.name} error={state.errors?.name} required />
      <Textarea label="Описание" name="description" optional rows={2} defaultValue={category?.description ?? ""} />
      <ImageField folder="categories" defaultUrl={category?.image_url ?? null} defaultPublicId={category?.image_public_id ?? null} label="Снимка (за арката на началната страница)" />
      <Toggle name="is_visible" label="Видима на сайта" defaultChecked={category?.is_visible ?? true} />
      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} label={category ? "Запази" : "Създай категорията"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}
