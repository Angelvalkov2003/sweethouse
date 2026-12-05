"use client";

import { useActionState, useState } from "react";
import { SortableList } from "@/components/admin/SortableList";
import { DeleteButton, FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { Input, Textarea } from "@/components/ui/fields";
import type { Faq } from "@/types/database";
import { deleteFaq, saveFaq } from "../../actions/content";

export function FaqManager({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-8">
      <p className="text-small">Въпросите се показват на страница „Торти по поръчка“. Влачи за подредба.</p>
      {faqs.length > 0 && (
        <SortableList
          items={faqs}
          table="faqs"
          label="Въпроси"
          className="border border-rose/70 bg-white"
          render={(f, handle) => (
            <div className="border-b border-rose/40 px-2 py-2 last:border-b-0">
              <div className="flex items-center gap-1">
                {handle}
                <span className="flex-1 font-semibold text-wine">
                  {f.question}
                  {!f.is_visible && <span className="ml-2 font-normal text-small text-plum/80">скрит</span>}
                </span>
                <button
                  type="button"
                  aria-expanded={open === f.id}
                  onClick={() => setOpen(open === f.id ? null : f.id)}
                  className="inline-flex min-h-11 items-center px-2 text-small font-semibold text-wine underline underline-offset-4"
                >
                  {open === f.id ? "Затвори" : "Редактирай"}
                </button>
              </div>
              {open === f.id && (
                <div className="px-3 pb-4">
                  <FaqForm faq={f} />
                  <div className="mt-3 border-t border-rose/40 pt-3">
                    <DeleteButton action={deleteFaq} hidden={{ id: f.id }} label="Изтрий въпроса" />
                  </div>
                </div>
              )}
            </div>
          )}
        />
      )}
      <section aria-labelledby="new-faq-h" className="border border-rose/70 bg-white p-5">
        <h2 id="new-faq-h" className="text-h3">
          Нов въпрос
        </h2>
        <FaqForm />
      </section>
    </div>
  );
}

function FaqForm({ faq }: { faq?: Faq }) {
  const [state, action] = useActionState<ActionState, FormData>(saveFaq, {});
  return (
    <form action={action} className="mt-4 space-y-4" key={faq ? undefined : state.ok ? state.at : undefined}>
      {faq && <input type="hidden" name="id" value={faq.id} />}
      <Input label="Въпрос" name="question" defaultValue={faq?.question} error={state.errors?.question} />
      <Textarea label="Отговор" name="answer" rows={3} defaultValue={faq?.answer} error={state.errors?.answer} />
      <Toggle name="is_visible" label="Видим на сайта" defaultChecked={faq?.is_visible ?? true} />
      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} label={faq ? "Запази" : "Добави въпроса"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}
