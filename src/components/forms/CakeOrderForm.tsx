"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { FormAlert, Honeypot, Input, Select, Textarea } from "@/components/ui/fields";
import { CAKE_OCCASIONS } from "@/config/site";
import { cakeOrderSchema } from "@/lib/validation/order";
import { ReferenceUploader } from "./ReferenceUploader";
import { ConfirmNote, ContactFields, OrdersDisabled, PickupFields, useOrderSubmit, type FormSettings } from "./shared";

const schema = cakeOrderSchema.omit({ type: true, startedAt: true });
type Values = z.input<typeof schema>;

const FLAVOR_LATER = "Ще уточним по телефона";

export function CakeOrderForm({ settings, flavors }: { settings: FormSettings; flavors: string[] }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      occasion: "Рожден ден",
      forWhom: "",
      servings: "",
      flavor: "",
      inscription: "",
      design: "",
      referenceImages: [],
      pickupDate: "",
      pickupTime: "",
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
  const inscription = form.watch("inscription") ?? "";
  const images = form.watch("referenceImages") ?? [];

  if (!settings.ordersEnabled) return <OrdersDisabled settings={settings} />;

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((v) => submit(v, { type: "custom_cake" }))}
      className="relative space-y-6"
      aria-describedby="cake-form-note"
    >
      {formError && <FormAlert>{formError}</FormAlert>}

      <fieldset className="space-y-6 [&:not(:first-of-type)]:pt-6">
        <legend className="mb-2 font-display text-h3 text-wine">Тортата</legend>
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Повод" error={errors.occasion?.message} {...form.register("occasion")}>
            {CAKE_OCCASIONS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </Select>
          <Input
            label="За кого / възраст"
            optional
            placeholder="напр. Мария, 5 години"
            error={errors.forWhom?.message}
            {...form.register("forWhom")}
          />
          <Input
            label="Брой парчета"
            inputMode="numeric"
            placeholder="напр. 12"
            error={errors.servings?.message}
            {...form.register("servings")}
          />
          {flavors.length > 0 ? (
            <Select
              label="Вкус / пълнеж"
              optional
              hint={
                <a href="#vkusove" className="link">
                  Виж вкусовете
                </a>
              }
              error={errors.flavor?.message}
              {...form.register("flavor")}
            >
              <option value="">Избери вкус</option>
              {flavors.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
              <option value={FLAVOR_LATER}>{FLAVOR_LATER}</option>
            </Select>
          ) : (
            <Input
              label="Вкус / пълнеж"
              optional
              placeholder="ако вече знаеш"
              error={errors.flavor?.message}
              {...form.register("flavor")}
            />
          )}
        </div>
        <Input
          label="Надпис"
          optional
          maxLength={60}
          counter={
            <span className="text-small tabular-nums text-plum/80" aria-live="polite">
              {inscription.length}/60
            </span>
          }
          error={errors.inscription?.message}
          {...form.register("inscription")}
        />
        <Textarea
          label="Как си представяш тортата?"
          optional
          rows={4}
          placeholder="Цветове, тема, любим герой…"
          error={errors.design?.message}
          {...form.register("design")}
        />
        <ReferenceUploader
          value={images}
          onChange={(v) => form.setValue("referenceImages", v, { shouldValidate: true })}
          error={errors.referenceImages?.message}
        />
      </fieldset>

      <fieldset className="space-y-6 [&:not(:first-of-type)]:pt-6">
        <legend className="mb-2 font-display text-h3 text-wine">Кога</legend>
        <PickupFields form={form} hours={settings.hours} leadDays={settings.cakeLeadDays} dateName="pickupDate" timeName="pickupTime" />
      </fieldset>

      <fieldset className="space-y-6 [&:not(:first-of-type)]:pt-6">
        <legend className="mb-2 font-display text-h3 text-wine">Твоите данни</legend>
        <ContactFields form={form} />
      </fieldset>

      <Honeypot {...form.register("website")} />

      <div className="space-y-3">
        <Button type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? "Изпращане…" : "Изпрати заявката"}
        </Button>
        <div id="cake-form-note">
          <ConfirmNote />
        </div>
      </div>
    </form>
  );
}
