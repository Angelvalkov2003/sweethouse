import "server-only";
import { revalidatePath } from "next/cache";
import type { ActionState } from "@/components/admin/ui";
import { getAdminSupabase } from "@/lib/supabase/admin";

/** Public pages are ISR – refresh them all after any admin change. */
export function revalidatePublic() {
  revalidatePath("/", "layout");
}

export function str(fd: FormData, name: string): string {
  return String(fd.get(name) ?? "").trim();
}

export function strOrNull(fd: FormData, name: string): string | null {
  const v = str(fd, name);
  return v === "" ? null : v;
}

export function bool(fd: FormData, name: string): boolean {
  return fd.get(name) === "on" || fd.get(name) === "true";
}

/** "5,50" / "5.50" → 550. Empty → null. Invalid → NaN. */
export function euroToCents(input: string): number | null {
  const v = input.replace(/\s|€/g, "").replace(",", ".");
  if (v === "") return null;
  if (!/^\d{1,5}(\.\d{1,2})?$/.test(v)) return Number.NaN;
  return Math.round(Number(v) * 100);
}

export function centsToEuroInput(cents: number | null): string {
  return cents === null ? "" : (cents / 100).toFixed(2).replace(".", ",");
}

export const NO_DB: ActionState = { ok: false, message: "Supabase не е настроен – промените не могат да се запазят." };

export function db() {
  return getAdminSupabase();
}

export function done(message = "Запазено"): ActionState {
  return { ok: true, message, at: Date.now() };
}

export function failed(message: string, errors?: Record<string, string>): ActionState {
  return { ok: false, message, errors, at: Date.now() };
}
