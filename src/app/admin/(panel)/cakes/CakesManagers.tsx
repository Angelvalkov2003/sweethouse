"use client";

import { useActionState, useState, type ReactNode } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { SortableList } from "@/components/admin/SortableList";
import { thumb } from "@/components/admin/upload";
import { DeleteButton, FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { Input, Textarea } from "@/components/ui/fields";
import type { CakeFlavor, CakeOccasion } from "@/types/database";
import { deleteCakeFlavor, deleteCakeOccasion, saveCakeFlavor, saveCakeOccasion } from "../../actions/content";

/* ---------------- Flavours ---------------- */

export function FlavorsManager({ flavors }: { flavors: CakeFlavor[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Block
      id="flavors-h"
      title="Вкусове"
      intro="На страницата: снимка + текст, ако има качена снимка (иначе само списък). Във формата за торта са падащо меню. Без вкусове във формата остава свободно поле. Влачи за подредба."
    >
      {flavors.length > 0 && (
        <SortableList
          items={flavors}
          table="cake_flavors"
          label="Вкусове"
          className="border border-rose/70 bg-white"
          render={(f, handle) => (
            <Row
              handle={handle}
              title={f.name}
              image={f.image_url}
              hidden={!f.is_visible}
              open={open === f.id}
              onToggle={() => setOpen(open === f.id ? null : f.id)}
            >
              <FlavorForm flavor={f} />
              <div className="mt-3 border-t border-rose/40 pt-3">
                <DeleteButton action={deleteCakeFlavor} hidden={{ id: f.id }} label="Изтрий вкуса" />
              </div>
            </Row>
          )}
        />
      )}
      <NewItem id="new-flavor-h" title="Нов вкус">
        <FlavorForm />
      </NewItem>
    </Block>
  );
}

function FlavorForm({ flavor }: { flavor?: CakeFlavor }) {
  const [state, action] = useActionState<ActionState, FormData>(saveCakeFlavor, {});
  return (
    <form action={action} className="mt-4 space-y-4" key={flavor ? undefined : state.ok ? state.at : undefined}>
      {flavor && <input type="hidden" name="id" value={flavor.id} />}
      <Input label="Вкус" name="name" maxLength={80} defaultValue={flavor?.name} placeholder="напр. Шоколад и малини" error={state.errors?.name} />
      <Textarea
        label="Описание"
        name="description"
        optional
        rows={2}
        maxLength={240}
        defaultValue={flavor?.description ?? ""}
        placeholder="Блат, крем и плодове – с няколко думи."
        error={state.errors?.description}
      />
      <ImageField
        folder="cakes"
        label="Снимка"
        defaultUrl={flavor?.image_url ?? null}
        defaultPublicId={flavor?.image_public_id ?? null}
        hint="По желание. Ако поне един вкус има снимка, на сайта се показват снимки и текст."
      />
      <Toggle name="is_visible" label="Видим на сайта" defaultChecked={flavor?.is_visible ?? true} />
      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} label={flavor ? "Запази" : "Добави вкуса"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}

/* ---------------- Occasions ---------------- */

export function OccasionsManager({ occasions }: { occasions: CakeOccasion[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Block id="occasions-h" title="За какъв повод?" intro="Картите със снимки под въведението. Влачи за подредба.">
      {occasions.length > 0 && (
        <SortableList
          items={occasions}
          table="cake_occasions"
          label="Поводи"
          className="border border-rose/70 bg-white"
          render={(o, handle) => (
            <Row
              handle={handle}
              title={o.title}
              image={o.image_url}
              hidden={!o.is_visible}
              open={open === o.id}
              onToggle={() => setOpen(open === o.id ? null : o.id)}
            >
              <OccasionForm occasion={o} />
              <div className="mt-3 border-t border-rose/40 pt-3">
                <DeleteButton action={deleteCakeOccasion} hidden={{ id: o.id }} label="Изтрий повода" />
              </div>
            </Row>
          )}
        />
      )}
      <NewItem id="new-occasion-h" title="Нов повод">
        <OccasionForm />
      </NewItem>
    </Block>
  );
}

function OccasionForm({ occasion }: { occasion?: CakeOccasion }) {
  const [state, action] = useActionState<ActionState, FormData>(saveCakeOccasion, {});
  return (
    <form action={action} className="mt-4 space-y-4" key={occasion ? undefined : state.ok ? state.at : undefined}>
      {occasion && <input type="hidden" name="id" value={occasion.id} />}
      <Input label="Заглавие" name="title" maxLength={60} defaultValue={occasion?.title} error={state.errors?.title} />
      <Textarea
        label="Текст"
        name="description"
        optional
        rows={2}
        maxLength={200}
        defaultValue={occasion?.description ?? ""}
        error={state.errors?.description}
      />
      <ImageField folder="cakes" defaultUrl={occasion?.image_url ?? null} defaultPublicId={occasion?.image_public_id ?? null} />
      {state.errors?.image && <p className="text-small font-medium text-wine">{state.errors.image}</p>}
      <Toggle name="is_visible" label="Видим на сайта" defaultChecked={occasion?.is_visible ?? true} />
      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} label={occasion ? "Запази" : "Добави повода"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}

/* ---------------- Shared ---------------- */

function Block({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-6">
      <div>
        <h2 id={id} className="text-h2">
          {title}
        </h2>
        <p className="mt-2 max-w-[70ch] text-small">{intro}</p>
      </div>
      {children}
    </section>
  );
}

function Row({
  handle,
  title,
  image,
  hidden,
  open,
  onToggle,
  children,
}: {
  handle: ReactNode;
  title: string;
  image?: string | null;
  hidden: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-rose/40 px-2 py-2 last:border-b-0">
      <div className="flex items-center gap-2">
        {handle}
        {image !== undefined && (
          <span className="aspect-[4/5] w-9 shrink-0 overflow-hidden bg-petal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {image && <img src={thumb(image, 72)} alt="" className="size-full object-cover" />}
          </span>
        )}
        <span className="flex-1 font-semibold text-wine">
          {title}
          {hidden && <span className="ml-2 font-normal text-small text-plum/80">скрит</span>}
        </span>
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="inline-flex min-h-11 items-center px-2 text-small font-semibold text-wine underline underline-offset-4"
        >
          {open ? "Затвори" : "Редактирай"}
        </button>
      </div>
      {open && <div className="px-3 pb-4">{children}</div>}
    </div>
  );
}

function NewItem({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border border-rose/70 bg-white p-5">
      <h3 id={id} className="text-h3">
        {title}
      </h3>
      {children}
    </section>
  );
}
