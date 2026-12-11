"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { submitOrder } from "@/app/actions/orders";
import { Checkbox, Input, Select, Textarea } from "@/components/ui/fields";
import { hoursForDay, minPickupDate, addDays } from "@/lib/hours";
import type { SubmitResult } from "@/lib/validation/order";
import { useClientValue } from "@/lib/use-client-value";
import type { OpeningHoursDay } from "@/types/database";

export interface FormSettings {
  hours: OpeningHoursDay[];
  minLeadDays: number;
  cakeLeadDays: number;
  ordersEnabled: boolean;
  phone: string;
  tel: string;
  email: string;
  menuEnabled: boolean;
}

/** Records when the form appeared (for the server's minimum fill time). */
export function useStartedAt() {
  const ref = useRef(0);
  useEffect(() => {
    ref.current = Date.now();
  }, []);
  return ref;
}

/** Submits through the server action, maps field errors back, redirects to the thank-you page. */
export function useOrderSubmit<T extends FieldValues>(form: UseFormReturn<T>, onSuccess?: () => void) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const started = useStartedAt();

  const submit = (values: T, extra: Record<string, unknown>) => {
    setFormError(null);
    startTransition(async () => {
      let result: SubmitResult;
      try {
        result = await submitOrder({ ...values, ...extra, startedAt: started.current || Date.now() - 60_000 });
      } catch {
        result = { ok: false, error: "Връзката прекъсна. Опитай отново." };
      }
      if (result.ok) {
        onSuccess?.();
        router.push(`/poruchka/blagodarim?n=${encodeURIComponent(result.number)}`);
        return;
      }
      setFormError(result.error);
      if (result.fieldErrors) {
        let first = true;
        for (const [key, message] of Object.entries(result.fieldErrors)) {
          form.setError(key as Path<T>, { type: "server", message }, { shouldFocus: first });
          first = false;
        }
      }
    });
  };

  return { submit, pending, formError };
}

function timeSlots(hours: OpeningHoursDay[], isoDate: string): string[] {
  const h = isoDate ? hoursForDay(hours, isoDate) : undefined;
  if (!h) return [];
  const [oh, om] = h.open.split(":").map(Number);
  const [ch, cm] = h.close.split(":").map(Number);
  const slots: string[] = [];
  for (let m = oh * 60 + om + 30; m <= ch * 60 + cm - 30; m += 30) {
    slots.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return slots;
}

/** Pickup date + time (time options follow the opening hours of the chosen day). */
export function PickupFields<T extends FieldValues>({
  form,
  hours,
  leadDays,
  dateName,
  timeName,
  dateLabel = "Дата за вземане",
}: {
  form: UseFormReturn<T>;
  hours: OpeningHoursDay[];
  leadDays: number;
  dateName: Path<T>;
  timeName: Path<T>;
  dateLabel?: string;
}) {
  const min = useClientValue(() => minPickupDate(leadDays), "");
  const date = form.watch(dateName) as string;
  const slots = useMemo(() => timeSlots(hours, date), [hours, date]);
  const closed = Boolean(date) && slots.length === 0;
  const errors = form.formState.errors;

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Input
        type="date"
        label={dateLabel}
        min={min || undefined}
        max={min ? addDays(min, 365) : undefined}
        hint={leadDays > 0 ? `Най-рано след ${leadDays} ${leadDays === 1 ? "ден" : "дни"}.` : undefined}
        error={(errors[dateName]?.message as string) || (closed ? "В този ден сме затворени." : undefined)}
        {...form.register(dateName)}
      />
      <Select
        label="Час"
        disabled={!date || closed}
        error={errors[timeName]?.message as string}
        hint={!date ? "Първо избери дата." : undefined}
        {...form.register(timeName)}
      >
        <option value="">Избери час</option>
        {slots.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </Select>
    </div>
  );
}

/** Name, phone, email, note and consent. */
export function ContactFields<T extends FieldValues>({
  form,
  noteLabel = "Бележка",
  noteHint,
}: {
  form: UseFormReturn<T>;
  noteLabel?: string;
  noteHint?: string;
}) {
  const errors = form.formState.errors;
  const err = (k: string) => errors[k]?.message as string | undefined;
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="Име" autoComplete="name" error={err("name")} {...form.register("name" as Path<T>)} />
        <Input
          label="Телефон"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08…"
          error={err("phone")}
          {...form.register("phone" as Path<T>)}
        />
      </div>
      <Input
        label="Имейл"
        type="email"
        autoComplete="email"
        optional
        hint="За потвърждение на заявката по имейл."
        error={err("email")}
        {...form.register("email" as Path<T>)}
      />
      <Textarea label={noteLabel} optional rows={3} hint={noteHint} error={err("note")} {...form.register("note" as Path<T>)} />
      <Checkbox
        label={
          <>
            Съгласен/на съм Sweet House да използва данните ми, за да се свърже с мен за тази заявка.{" "}
            <Link href="/poveritelnost" className="link" target="_blank">
              Поверителност
            </Link>
          </>
        }
        error={err("consent")}
        {...form.register("consent" as Path<T>)}
      />
    </>
  );
}

export function OrdersDisabled({ settings }: { settings: FormSettings }) {
  return (
    <div className="panel">
      <p className="font-display text-h3 text-wine">В момента не приемаме онлайн заявки.</p>
      <p className="mt-2">
        Обади се на{" "}
        <a href={`tel:${settings.tel}`} className="link tabular-nums">
          {settings.phone}
        </a>
        .
      </p>
    </div>
  );
}

export function ConfirmNote() {
  return <p className="text-small">Заявката е потвърдена, след като ти се обадим. Плащане онлайн няма.</p>;
}
