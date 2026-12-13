"use client";

import { useActionState } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { Input, Textarea } from "@/components/ui/fields";
import type { Highlight } from "@/types/database";
import { saveHighlight } from "../../../actions/content";

export function HighlightForm({ highlight: h }: { highlight?: Highlight }) {
  const [state, action] = useActionState<ActionState, FormData>(saveHighlight, {});
  const e = state.errors ?? {};
  return (
    <form action={action} className="space-y-6">
      {h && <input type="hidden" name="id" value={h.id} />}
      <div className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <Input label="Заглавие" name="title" defaultValue={h?.title} maxLength={80} placeholder="напр. Торта на седмицата" error={e.title} required />
        <Textarea
          label="Кратък текст"
          name="description"
          optional
          rows={3}
          maxLength={220}
          defaultValue={h?.description ?? ""}
          hint="Едно-две изречения. До 220 знака."
          error={e.description}
        />
        <div>
          <ImageField
            folder="highlights"
            label="Снимка"
            defaultUrl={h?.image_url ?? null}
            defaultPublicId={h?.image_public_id ?? null}
            hint="Формат 4:5 – същата снимка като в Instagram."
          />
          {e.image && <p className="mt-2 text-small font-medium text-wine">{e.image}</p>}
        </div>
      </div>

      <fieldset className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <legend className="px-1 font-display text-h3 text-wine">Линк</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Към"
            name="link_url"
            optional
            defaultValue={h?.link_url ?? ""}
            placeholder="/torti-po-poruchka#zayavka"
            hint="Страница от сайта (започва с /) или https://… На снимката се появява бутон „Виж“."
            error={e.link_url}
          />
          <Input label="Текст върху снимката" name="link_label" optional maxLength={40} defaultValue={h?.link_label ?? ""} placeholder="Виж" />
        </div>
        <Input
          label="Цена"
          name="price"
          optional
          defaultValue={h?.price_cents != null ? (h.price_cents / 100).toFixed(2).replace(".", ",") : ""}
          placeholder="12,90"
          hint="По желание. Показва се под заглавието. Празно = без цена."
          error={e.price}
        />
      </fieldset>

      <fieldset className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <legend className="px-1 font-display text-h3 text-wine">Кога се показва</legend>
        <p className="-mt-2 text-small">Празно = винаги. Така можеш да подготвиш акцента за следващата седмица предварително.</p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="От" type="date" name="starts_on" optional defaultValue={h?.starts_on ?? ""} error={e.starts_on} />
          <Input label="До (включително)" type="date" name="ends_on" optional defaultValue={h?.ends_on ?? ""} error={e.ends_on} />
        </div>
        <Toggle name="is_visible" label="Видим на сайта" defaultChecked={h?.is_visible ?? true} />
      </fieldset>

      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} label={h ? "Запази" : "Добави акцента"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}
