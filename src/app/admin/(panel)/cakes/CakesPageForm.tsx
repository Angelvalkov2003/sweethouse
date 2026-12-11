"use client";

import { useActionState } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { FormMessage, SaveButton, type ActionState } from "@/components/admin/ui";
import { Input, Textarea } from "@/components/ui/fields";
import type { SiteSettings } from "@/types/database";
import { saveCakesPage } from "../../actions/content";

export function CakesPageForm({ settings: s }: { settings: SiteSettings }) {
  const [state, action] = useActionState<ActionState, FormData>(saveCakesPage, {});
  const e = state.errors ?? {};
  return (
    <section aria-labelledby="cakes-intro-h" className="border border-rose/70 bg-white p-5 md:p-6">
      <h2 id="cakes-intro-h" className="text-h3">
        Въведение
      </h2>
      <form action={action} className="mt-4 space-y-5">
        <Input label="Заглавие" name="cakes_title" defaultValue={s.cakes_title} maxLength={80} error={e.cakes_title} />
        <Textarea label="Текст" name="cakes_intro" rows={3} maxLength={600} defaultValue={s.cakes_intro} error={e.cakes_intro} />
        <ImageField
          folder="cakes"
          name="cakes_image"
          label="Снимка до заглавието"
          defaultUrl={s.cakes_image_url}
          defaultPublicId={s.cakes_image_public_id}
          hint="Без снимка се показва тортата с Мини Маус."
        />
        {e.cakes_image && <p className="text-small font-medium text-wine">{e.cakes_image}</p>}
        <Textarea
          label="„Добре е да знаеш“"
          name="cakes_tips"
          optional
          rows={4}
          defaultValue={s.cakes_tips.join("\n")}
          hint="По една бележка на ред. Показват се до формата за заявка."
          error={e.cakes_tips}
        />
        <div className="flex flex-wrap items-center gap-4">
          <SaveButton state={state} />
          <FormMessage state={state} />
        </div>
      </form>
    </section>
  );
}
