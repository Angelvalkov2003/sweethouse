"use client";

import { useSyncExternalStore } from "react";

/** "Моята поръчка" – the visitor's order list, kept in localStorage. */
export interface CartItem {
  id: string;
  name: string;
  price_cents: number | null;
  unit: string;
  /** Product photo for the order list (older saved lists may not have one). */
  image?: string | null;
  quantity: number;
}

const KEY = "sweethouse-order-v1";
const EMPTY: CartItem[] = [];
let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  if (typeof window === "undefined") return EMPTY;
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    cache = Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.id === "string" && Number.isInteger(i.quantity) && i.quantity > 0)
      : [];
  } catch {
    cache = [];
  }
  return cache;
}

function write(items: CartItem[]) {
  cache = items;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* storage full or blocked – keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useCartCount(): number {
  const items = useCart();
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

export const MAX_QTY = 50;

export const CART_ADD_EVENT = "sh-cart-add";

export function addToCart(item: Omit<CartItem, "quantity">, quantity: number) {
  const items = read();
  const existing = items.find((i) => i.id === item.id);
  const next = existing
    ? items.map((i) => (i.id === item.id ? { ...i, ...item, quantity: Math.min(MAX_QTY, i.quantity + quantity) } : i))
    : [...items, { ...item, quantity: Math.min(MAX_QTY, quantity) }];
  write(next);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CART_ADD_EVENT, { detail: { id: item.id, quantity } }));
  }
}

export function setQuantity(id: string, quantity: number) {
  const items = read();
  write(
    quantity <= 0
      ? items.filter((i) => i.id !== id)
      : items.map((i) => (i.id === id ? { ...i, quantity: Math.min(MAX_QTY, quantity) } : i)),
  );
}

export function removeFromCart(id: string) {
  write(read().filter((i) => i.id !== id));
}

export function clearCart() {
  write([]);
}

export function cartTotalCents(items: CartItem[]): { total: number; hasUnpriced: boolean } {
  let total = 0;
  let hasUnpriced = false;
  for (const i of items) {
    if (i.price_cents === null) hasUnpriced = true;
    else total += i.price_cents * i.quantity;
  }
  return { total, hasUnpriced };
}
