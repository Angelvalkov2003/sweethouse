"use client";

import { useActionState } from "react";
import { ImageField } from "@/components/admin/ImageField";
import { FormMessage, SaveButton, Toggle, type ActionState } from "@/components/admin/ui";
import { Input, Textarea } from "@/components/ui/fields";
import type { EventItem } from "@/types/database";
import { saveEvent } from "../../../actions/content";

function sofiaParts(iso: string | null) {
  if (!iso) return { date: "", time: "" };
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Sofia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const g = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { date: `${g("year")}-${g("month")}-${g("day")}`, time: `${g("hour")}:${g("minute")}` };
}

export function EventForm({ event }: { event?: EventItem }) {
  const [state, action] = useActionState<ActionState, FormData>(saveEvent, {});
  const start = sofiaParts(event?.starts_at ?? null);
  const end = sofiaParts(event?.ends_at ?? null);
  const e = state.errors ?? {};
  return (
    <form action={action} className="space-y-6">
      {event && <input type="hidden" name="id" value={event.id} />}
      <div className="grid gap-5 border border-rose/70 bg-white p-5 md:p-6">
        <Input label="Заглавие" name="title" defaultValue={event?.title} error={e.title} required />
        <Textarea label="Описание" name="description" optional rows={4} defaultValue={event?.description ?? ""} />
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Дата" type="date" name="date" defaultValue={start.date} error={e.date} />
          <Input label="Начало" type="time" name="start_time" defaultValue={start.time} />
          <Input label="Край" type="time" name="end_time" optional defaultValue={end.time} error={e.end_time} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Цена в евро"
            name="price"
            optional
            inputMode="decimal"
            defaultValue={event?.price_cents != null ? (event.price_cents / 100).toFixed(2).replace(".", ",") : ""}
            error={e.price}
          />
          <Input label="Брой места" name="capacity" optional inputMode="numeric" defaultValue={event?.capacity ?? ""} error={e.capacity} />
        </div>
        <ImageField folder="events" defaultUrl={event?.image_url ?? null} defaultPublicId={event?.image_public_id ?? null} />
        <Toggle name="is_visible" label="Видимо на сайта" defaultChecked={event?.is_visible ?? true} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <SaveButton state={state} label={event ? "Запази" : "Създай събитието"} />
        <FormMessage state={state} />
      </div>
    </form>
  );
}
