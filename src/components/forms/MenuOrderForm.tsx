"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormAlert, Honeypot } from "@/components/ui/fields";
import { cartTotalCents, clearCart, MAX_QTY, removeFromCart, setQuantity, useCart, type CartItem } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { menuOrderSchema } from "@/lib/validation/order";
import { ConfirmNote, ContactFields, OrdersDisabled, PickupFields, useOrderSubmit, type FormSettings } from "./shared";

const schema = menuOrderSchema.omit({ type: true, startedAt: true, items: true });
type Values = z.input<typeof schema>;

function mailtoHref(items: CartItem[], email: string) {
  const lines = items.map((i) => `${i.quantity} × ${i.name}`).join("\n");
  const body = `Здравейте,\n\nбих искал/а да поръчам:\n${lines}\n\nДата и час за вземане: \nИме: \nТелефон: \n`;
  return `mailto:${email}?subject=${encodeURIComponent("Поръчка от сайта")}&body=${encodeURIComponent(body)}`;
}

export function MenuOrderForm({ settings }: { settings: FormSettings }) {
  const items = useCart();
  const { total, hasUnpriced } = cartTotalCents(items);
  const allUnpriced = items.length > 0 && items.every((i) => i.price_cents === null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { pickupDate: "", pickupTime: "", name: "", phone: "", email: "", note: "", consent: false, website: "" },
  });
  const { submit, pending, formError } = useOrderSubmit(form, clearCart);

  if (items.length === 0) {
    return (
      <div className="panel max-w-2xl">
        <h2 className="text-h3">Поръчката ти е празна.</h2>
        <p className="mt-3">
          Избери нещо от менюто или ни разкажи за торта по поръчка – ще ти се обадим, за да уточним всичко.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href="/menu">Към менюто</ButtonLink>
          <ButtonLink href="/torti-po-poruchka#zayavka" variant="quiet">
            Торта по поръчка
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <section aria-labelledby="order-list-h" className="panel lg:sticky lg:top-28">
        <h2 id="order-list-h" className="text-h3">
          Твоят списък
        </h2>
        <ul className="mt-4 divide-y divide-rose/50">
          {items.map((i) => (
            <li key={i.id} className="py-4">
              <div className="flex items-baseline justify-between gap-4">
                <p className="font-display text-xl text-wine">{i.name}</p>
                <p className="shrink-0 tabular-nums">
                  {i.price_cents !== null ? formatPrice(i.price_cents * i.quantity) : <span className="text-small">при запитване</span>}
                </p>
              </div>
              <div className="mt-2 flex items-center gap-4">
                <div className="inline-flex items-center rounded-ui border border-plum/40 bg-white" role="group" aria-label={`Количество за ${i.name}`}>
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center text-wine"
                    onClick={() => setQuantity(i.id, i.quantity - 1)}
                    aria-label={i.quantity === 1 ? `Махни ${i.name}` : "Намали количеството"}
                  >
                    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                      <path d="M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                  <output className="w-8 text-center font-semibold tabular-nums">{i.quantity}</output>
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center text-wine disabled:opacity-40"
                    onClick={() => setQuantity(i.id, i.quantity + 1)}
                    disabled={i.quantity >= MAX_QTY}
                    aria-label="Увеличи количеството"
                  >
                    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
                      <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
                <span className="text-small">{i.unit}</span>
                <button type="button" onClick={() => removeFromCart(i.id)} className="ml-auto min-h-11 text-small text-wine underline underline-offset-4">
                  Махни
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-2 border-t border-rose pt-4">
          {allUnpriced ? (
            <p className="text-lg">Цената е при запитване – ще ти я кажем по телефона.</p>
          ) : (
            <>
              <p className="flex items-baseline justify-between gap-4 text-lg">
                <span>Ориентировъчно</span>
                <span className="font-semibold tabular-nums">{formatPrice(total)}</span>
              </p>
              {hasUnpriced && <p className="mt-1 text-small">Някои продукти са с цена при запитване – ще ти я кажем по телефона.</p>}
            </>
          )}
          <p className="mt-1 text-small">Крайната сума потвърждаваме при обаждането.</p>
        </div>
        <p className="mt-6 text-small">
          Предпочиташ друг начин?{" "}
          <a href={`tel:${settings.tel}`} className="link">
            Обади се
          </a>{" "}
          или{" "}
          <a href={mailtoHref(items, settings.email)} className="link">
            изпрати по имейл
          </a>
          .{" "}
          <Link href="/menu" className="link">
            Добави още
          </Link>
        </p>
      </section>

      <section aria-labelledby="order-form-h">
        <h2 id="order-form-h" className="text-h3">
          Кога и за кого
        </h2>
        {!settings.ordersEnabled ? (
          <div className="mt-4">
            <OrdersDisabled settings={settings} />
          </div>
        ) : (
          <form
            noValidate
            className="relative mt-6 space-y-6"
            onSubmit={form.handleSubmit((v) =>
              submit(v, {
                type: "menu",
                items: items.map((i) => ({ id: i.id, quantity: i.quantity, name: i.name, price_cents: i.price_cents, unit: i.unit })),
              }),
            )}
          >
            {formError && <FormAlert>{formError}</FormAlert>}
            <PickupFields form={form} hours={settings.hours} leadDays={settings.minLeadDays} dateName="pickupDate" timeName="pickupTime" />
            <ContactFields form={form} />
            <Honeypot {...form.register("website")} />
            <div className="space-y-3">
              <Button type="submit" disabled={pending} className="w-full sm:w-auto">
                {pending ? "Изпращане…" : "Изпрати заявката"}
              </Button>
              <ConfirmNote />
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
