"use client";

import { useActionState, useState } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { Input, Select, Textarea } from "@/components/ui/fields";
import { ALLERGENS, PRODUCT_UNITS } from "@/config/site";
import { priceLabel } from "@/lib/format";
import type { Dessert } from "@/types/database";
import { saveDessert } from "../../actions/desserts";

function toCents(v: string): number | null {
  const s = v.replace(/\s|€/g, "").replace(",", ".");
  if (!s || !/^\d{1,5}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number(s) * 100);
}

export function DessertForm({ dessert }: { dessert?: Dessert }) {
  const [state, action] = useActionState<ActionState, FormData>(saveDessert, {});
  const [price, setPrice] = useState(
    dessert?.price_cents != null ? (dessert.price_cents / 100).toFixed(2).replace(".", ",") : "",
  );
  const [prefix, setPrefix] = useState(dessert?.price_prefix ?? "");
  const [unit, setUnit] = useState(dessert?.unit ?? "бр.");
  const cents = toCents(price);
  const e = state.errors ?? {};

  return (
    <form action={action} className="space-y-6">
      {dessert && <input type="hidden" name="id" value={dessert.id} />}
      <div className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <Input label="Име" name="name" defaultValue={dessert?.name} error={e.name} required />
        <Textarea
          label="Описание"
          name="description"
          optional
          rows={4}
          defaultValue={dessert?.description ?? ""}
          hint="Пълният текст в попъпа на сайта."
        />
        <Input
          label="Грамаж / размер"
          name="weight_label"
          optional
          placeholder="напр. 180 г"
          defaultValue={dessert?.weight_label ?? ""}
          error={e.weight_label}
        />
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
          <Input
            label="Пред цената"
            name="price_prefix"
            optional
            placeholder="напр. от"
            value={prefix}
            onChange={(ev) => setPrefix(ev.target.value)}
          />
          <Select label="Мерна единица" name="unit" value={unit} onChange={(ev) => setUnit(ev.target.value)} error={e.unit}>
            {PRODUCT_UNITS.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </Select>
        </div>
        <p className="bg-petal px-4 py-3" aria-live="polite">
          <span className="text-small text-plum/80">На сайта: </span>
          <span className="font-semibold tabular-nums">
            {priceLabel(cents, prefix)}
            {cents !== null && <span className="font-normal"> / {unit}</span>}
          </span>
        </p>
      </fieldset>

      <div className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <ImageField
          folder="desserts"
          defaultUrl={dessert?.image_url ?? null}
          defaultPublicId={dessert?.image_public_id ?? null}
          hint="Формат 4:5."
        />
        {e.image && <p className="text-small font-medium text-wine">{e.image}</p>}
      </div>

      <fieldset className="border border-rose/70 bg-white p-5 md:p-6">
        <legend className="px-1 font-display text-h3 text-wine">Алергени</legend>
        <div className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          {ALLERGENS.map((a) => (
            <label key={a} className="flex min-h-11 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                name="allergens"
                value={a}
                defaultChecked={dessert?.allergens.includes(a)}
                className="size-5 accent-wine"
              />
              {a}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="divide-y divide-rose/40 border border-rose/70 bg-white px-5 md:px-6">
        <Toggle name="is_visible" label="Видим" hint="Показва се в „Нашите десерти“." defaultChecked={dessert?.is_visible ?? true} />
        <Toggle
          name="is_orderable"
          label="За поръчка"
          hint="Бутон „Добави в количката“."
          defaultChecked={dessert?.is_orderable ?? true}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} label={dessert ? "Запази" : "Добави десерта"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}
