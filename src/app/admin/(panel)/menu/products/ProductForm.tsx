"use client";

import { useActionState, useState } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { Input, Select, Textarea } from "@/components/ui/fields";
import { ALLERGENS, PRODUCT_UNITS } from "@/config/site";
import { priceLabel } from "@/lib/format";
import type { Category, Product } from "@/types/database";
import { saveProduct } from "../../../actions/menu";

function toCents(v: string): number | null {
  const s = v.replace(/\s|€/g, "").replace(",", ".");
  if (!s || !/^\d{1,5}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}

export function ProductForm({
  product,
  categories,
  defaultCategory,
  created,
}: {
  product?: Product;
  categories: Category[];
  defaultCategory?: string;
  created?: boolean;
}) {
  const [state, action] = useActionState<ActionState, FormData>(
    saveProduct,
    created ? { ok: true, message: "Продуктът е създаден" } : {},
  );
  const [price, setPrice] = useState(product?.price_cents != null ? (product.price_cents / 100).toFixed(2).replace(".", ",") : "");
  const [prefix, setPrefix] = useState(product?.price_prefix ?? "");
  const [unit, setUnit] = useState(product?.unit ?? "бр.");
  const cents = toCents(price);
  const e = state.errors ?? {};

  return (
    <form action={action} className="space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <Input label="Име" name="name" defaultValue={product?.name} error={e.name} required />
        <Select label="Категория" name="category_id" defaultValue={product?.category_id ?? defaultCategory ?? categories[0]?.id} error={e.category_id}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Textarea label="Кратко описание" name="description" optional rows={3} defaultValue={product?.description ?? ""} />
      </div>

      <fieldset className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <legend className="px-1 font-display text-h3 text-wine">Цена</legend>
        <div className="grid gap-5 sm:grid-cols-3">
          <Input
            label="Цена в евро"
            name="price"
            inputMode="decimal"
            placeholder="напр. 5,50"
            hint="Празно = „Цена при запитване“"
            value={price}
            onChange={(ev) => setPrice(ev.target.value)}
            error={e.price}
          />
          <Input label="Пред цената" name="price_prefix" optional placeholder="напр. от" value={prefix} onChange={(ev) => setPrefix(ev.target.value)} />
          <Select label="Мерна единица" name="unit" value={unit} onChange={(ev) => setUnit(ev.target.value)} error={e.unit}>
            {PRODUCT_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </Select>
        </div>
        <p className="bg-petal px-4 py-3" aria-live="polite">
          <span className="text-small text-plum/80">Така ще изглежда в менюто: </span>
          <span className="font-semibold tabular-nums">
            {priceLabel(cents, prefix)}
            {cents !== null && <span className="font-normal"> / {unit}</span>}
          </span>
        </p>
      </fieldset>

      <div className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <ImageField folder="products" defaultUrl={product?.image_url ?? null} defaultPublicId={product?.image_public_id ?? null} />
      </div>

      <fieldset className="border border-rose/70 bg-white p-5 md:p-6">
        <legend className="px-1 font-display text-h3 text-wine">Алергени</legend>
        <div className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          {ALLERGENS.map((a) => (
            <label key={a} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input type="checkbox" name="allergens" value={a} defaultChecked={product?.allergens.includes(a)} className="size-5 accent-wine" />
              {a}
            </label>
          ))}
        </div>
        <Input
          wrapperClassName="mt-4"
          label="Етикети"
          name="tags"
          optional
          placeholder="напр. ново, веган, сезонно"
          hint="Раздели със запетая."
          defaultValue={product?.tags.join(", ")}
        />
      </fieldset>

      <div className="divide-y divide-rose/40 border border-rose/70 bg-white px-5 md:px-6">
        <Toggle name="is_visible" label="Видим" hint="Показва се на сайта. Скритите не се виждат никъде." defaultChecked={product?.is_visible ?? true} />
        <Toggle name="is_orderable" label="За поръчка" hint="Има бутон „Добави“ към поръчката." defaultChecked={product?.is_orderable ?? false} />
        <Toggle
          name="is_featured"
          label="На началната страница"
          hint="Показва се в „Поръчай за вкъщи“ на началната страница. Включи и „За поръчка“, за да има бутон „Добави“."
          defaultChecked={product?.is_featured ?? false}
        />
      </div>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-4 border-t border-rose/60 bg-petal px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        <SaveButton state={state} label={product ? "Запази" : "Създай продукта"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}
