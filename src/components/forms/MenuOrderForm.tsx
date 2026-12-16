"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Bow } from "@/components/brand/Bow";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FormAlert, Honeypot } from "@/components/ui/fields";
import { PhotoPlaceholder } from "@/components/ui/Photo";
import { SmartImage } from "@/components/ui/SmartImage";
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

function countLabel(n: number) {
  return n === 1 ? "1 продукт" : `${n} продукта`;
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
      <path d="M4 7h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M9.5 7V5.25c0-.7.55-1.25 1.25-1.25h2.5c.7 0 1.25.55 1.25 1.25V7" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M6.25 7l.85 11.55A1.6 1.6 0 0 0 8.7 20h6.6a1.6 1.6 0 0 0 1.6-1.45L17.75 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M10.25 10.5v6M13.75 10.5v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** One line of the order: 4:5 photo, name and unit price, − qty + stepper, line total, bin. */
function CartLine({ item: i }: { item: CartItem }) {
  const [leaving, setLeaving] = useState(false);

  function remove() {
    if (leaving) return;
    setLeaving(true);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => removeFromCart(i.id), reduce ? 0 : 340);
  }

  return (
    <li className={`cart-line ${leaving ? "cart-line--out" : ""}`}>
      <div className="cart-line__inner">
        <div className="cart-line__photo">
          {i.image ? (
            <SmartImage src={i.image} alt="" fill sizes="6rem" className="object-cover" />
          ) : (
            <PhotoPlaceholder />
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="pt-1 font-display text-lg leading-snug text-wine sm:text-xl">{i.name}</p>
            <button type="button" onClick={remove} className="cart-line__bin" aria-label={`Премахни ${i.name}`}>
              <TrashIcon />
            </button>
          </div>
          <p className="text-small text-plum/75">
            {i.price_cents !== null ? (
              <>
                <span className="tabular-nums">{formatPrice(i.price_cents)}</span> / {i.unit}
              </>
            ) : (
              "цена при запитване"
            )}
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="cart-qty" role="group" aria-label={`Количество за ${i.name}`}>
              <button
                type="button"
                className="cart-qty__btn"
                onClick={() => setQuantity(i.id, i.quantity - 1)}
                disabled={i.quantity <= 1}
                aria-label={`Едно по-малко: ${i.name}`}
              >
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                  <path d="M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
              <span className="cart-qty__value" aria-live="polite">
                {i.quantity}
              </span>
              <button
                type="button"
                className="cart-qty__btn"
                onClick={() => setQuantity(i.id, i.quantity + 1)}
                disabled={i.quantity >= MAX_QTY}
                aria-label={`Още едно: ${i.name}`}
              >
                <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                  <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <p className="shrink-0 font-semibold tabular-nums text-wine">
              {i.price_cents !== null ? formatPrice(i.price_cents * i.quantity) : ""}
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}

export function MenuOrderForm({ settings }: { settings: FormSettings }) {
  const items = useCart();
  const pieces = items.reduce((sum, i) => sum + i.quantity, 0);
  const { total, hasUnpriced } = cartTotalCents(items);
  const allUnpriced = items.length > 0 && items.every((i) => i.price_cents === null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { pickupDate: "", pickupTime: "", name: "", phone: "", email: "", note: "", consent: false, website: "" },
  });
  const { submit, pending, formError } = useOrderSubmit(form, clearCart);
  const browseHref = settings.menuEnabled ? "/menu" : "/deserti";

  if (items.length === 0) {
    return (
      <div className="panel max-w-2xl">
        <h2 className="text-h3">Поръчката ти е празна.</h2>
        <p className="mt-3">
          {settings.menuEnabled ? "Избери нещо от менюто" : "Избери нещо от нашите десерти"} или ни разкажи за
          торта по поръчка – ще ти се обадим, за да уточним всичко.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
          <ButtonLink href={browseHref}>{settings.menuEnabled ? "Към менюто" : "Към десертите"}</ButtonLink>
          <ButtonLink href="/torti-po-poruchka#zayavka" variant="quiet">
            Торта по поръчка
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <section aria-labelledby="order-list-h" className="menu-card cart-sheet !p-5 sm:!p-8 lg:sticky lg:top-28">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="order-list-h" className="text-h3">
            Твоят списък
          </h2>
          <p className="text-small text-plum/75 tabular-nums">{countLabel(pieces)}</p>
        </div>
        <Bow align="left" className="mt-3" />
        <ul className="cart-list mt-5">
          {items.map((i) => (
            <CartLine key={i.id} item={i} />
          ))}
        </ul>
        <div className="mt-2 border-t border-rose/50 pt-4">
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
          <Link href={browseHref} className="link">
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
