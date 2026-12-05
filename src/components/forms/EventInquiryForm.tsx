"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { FormAlert, Honeypot, Input, Select } from "@/components/ui/fields";
import { EVENT_KINDS } from "@/config/site";
import { addDays, minPickupDate } from "@/lib/hours";
import { useClientValue } from "@/lib/use-client-value";
import { eventInquirySchema } from "@/lib/validation/order";
import { ConfirmNote, ContactFields, OrdersDisabled, useOrderSubmit, type FormSettings } from "./shared";

const schema = eventInquirySchema.omit({ type: true, startedAt: true });
type Values = z.input<typeof schema>;

export function EventInquiryForm({ settings, defaultKind }: { settings: FormSettings; defaultKind?: string }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      kind: (EVENT_KINDS as readonly string[]).includes(defaultKind ?? "") ? (defaultKind as Values["kind"]) : "Рожден ден",
      eventDate: "",
      guests: "",
      age: "",
      name: "",
      phone: "",
      email: "",
      note: "",
      consent: false,
      website: "",
    },
  });
  const { submit, pending, formError } = useOrderSubmit(form);
  const errors = form.formState.errors;
  const min = useClientValue(() => minPickupDate(1), "");

  if (!settings.ordersEnabled) return <OrdersDisabled settings={settings} />;

  return (
    <form noValidate onSubmit={form.handleSubmit((v) => submit(v, { type: "event" }))} className="relative space-y-6">
      {formError && <FormAlert>{formError}</FormAlert>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Select label="Какво празнуваме" error={errors.kind?.message} {...form.register("kind")}>
          {EVENT_KINDS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </Select>
        <Input
          type="date"
          label="Дата"
          min={min || undefined}
          max={min ? addDays(min, 365) : undefined}
          error={errors.eventDate?.message}
          {...form.register("eventDate")}
        />
        <Input
          label="Брой гости / деца"
          inputMode="numeric"
          placeholder="напр. 10"
          error={errors.guests?.message}
          {...form.register("guests")}
        />
        <Input label="Възраст на децата" optional placeholder="напр. 6–8 години" error={errors.age?.message} {...form.register("age")} />
      </div>
      <ContactFields form={form} noteLabel="Разкажи ни повече" noteHint="Час, тема, торта – каквото вече знаеш." />
      <Honeypot {...form.register("website")} />
      <div className="space-y-3">
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Изпращане…" : "Изпрати запитването"}
        </Button>
        <ConfirmNote />
      </div>
    </form>
  );
}
