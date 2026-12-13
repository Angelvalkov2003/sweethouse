"use server";

import { after } from "next/server";
import { getSettings } from "@/lib/data/public";
import { sendCustomerConfirmation, sendShopNotification } from "@/lib/email";
import type { EmailOrder } from "@/emails/OrderEmails";
import { verifyUpload, isCloudinaryConfigured } from "@/lib/cloudinary";
import { formatDate, formatPrice, formatShortDate, normalizeBgPhone, orderNumber } from "@/lib/format";
import { addDays, minPickupDate, validatePickup } from "@/lib/hours";
import { currentIpHash, memoryCount, memoryRecord } from "@/lib/security";
import { ordersEmail } from "@/lib/server-env";
import { getAdminSupabase } from "@/lib/supabase/admin";
import { MAX_REFERENCE_BYTES, orderSchema, type SubmitResult } from "@/lib/validation/order";
import { ORDER_TYPE_LABELS, type OrderItem, type OrderType, type ReferenceImage } from "@/types/database";

const MIN_FILL_MS = 3000;
const MAX_PER_HOUR = 5;
const HOUR = 60 * 60 * 1000;

function fail(error: string, fieldErrors?: Record<string, string>): SubmitResult {
  return { ok: false, error, fieldErrors };
}

export async function submitOrder(input: unknown): Promise<SubmitResult> {
  const settings = await getSettings();
  const callUs = `Обади се на ${settings.phone}.`;

  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return fail("Провери отбелязаните полета.", fieldErrors);
  }
  const data = parsed.data;

  // Bot checks: honeypot and minimum fill time.
  if (data.website) return fail(`Не успяхме да изпратим заявката. ${callUs}`);
  if (Date.now() - data.startedAt < MIN_FILL_MS) {
    return fail("Изпрати отново след секунда – формата беше попълнена твърде бързо.");
  }

  if (!settings.orders_enabled) {
    return fail(`В момента не приемаме онлайн заявки. ${callUs}`);
  }

  // Rate limit: 5 requests per hour per IP hash.
  const ipHash = await currentIpHash();
  const db = getAdminSupabase();
  let recent = memoryCount(`order:${ipHash}`, HOUR);
  if (db) {
    const { count } = await db
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", new Date(Date.now() - HOUR).toISOString());
    recent = Math.max(recent, count ?? 0);
  }
  if (recent >= MAX_PER_HOUR) {
    return fail(`Изпрати много заявки за кратко време. Опитай по-късно или ${callUs.toLowerCase()}`);
  }

  // Dates.
  let pickupDate: string | null = null;
  let pickupTime: string | null = null;
  if (data.type === "menu" || data.type === "custom_cake") {
    const lead = data.type === "menu" ? settings.min_lead_days : settings.custom_cake_lead_days;
    const err = validatePickup(settings.opening_hours, data.pickupDate, data.pickupTime, lead);
    if (err) return fail("Провери датата и часа.", { pickupDate: err });
    pickupDate = data.pickupDate;
    pickupTime = data.pickupTime;
  } else {
    const earliest = minPickupDate(1);
    if (data.eventDate < earliest || data.eventDate > addDays(earliest, 365)) {
      return fail("Провери датата.", { eventDate: "Избери дата от утре до една година напред." });
    }
    pickupDate = data.eventDate;
  }

  // Items snapshot (prices re-read from the database).
  let items: OrderItem[] = [];
  let estimated: number | null = null;
  if (data.type === "menu") {
    if (db) {
      const ids = data.items.map((i) => i.id);
      const { data: rows, error } = await db
        .from("products")
        .select("id, name, price_cents, unit, is_visible, is_orderable")
        .in("id", ids);
      if (error) console.error("[orders] product lookup failed", error.message);
      const byId = new Map((rows ?? []).map((r) => [r.id as string, r]));
      for (const i of data.items) {
        const row = byId.get(i.id);
        if (!rows || error) {
          items.push({ id: i.id, name: i.name, quantity: i.quantity, price_cents: i.price_cents, unit: i.unit });
        } else if (row && row.is_visible && row.is_orderable) {
          items.push({ id: row.id, name: row.name, quantity: i.quantity, price_cents: row.price_cents, unit: row.unit });
        }
      }
      if (items.length === 0) return fail("Продуктите в поръчката вече не са налични. Обнови менюто.");
    } else {
      items = data.items.map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, price_cents: i.price_cents, unit: i.unit }));
    }
    const priced = items.filter((i) => i.price_cents !== null);
    estimated = priced.length ? priced.reduce((s, i) => s + (i.price_cents ?? 0) * i.quantity, 0) : null;
  }

  // Inspiration photos must really be in our Cloudinary folder and ≤ 5 MB.
  let referenceImages: ReferenceImage[] = [];
  if (data.type === "custom_cake" && data.referenceImages.length > 0 && isCloudinaryConfigured) {
    const checks = await Promise.all(
      data.referenceImages.map((img) => verifyUpload(img.public_id, "sweethouse/orders", MAX_REFERENCE_BYTES)),
    );
    referenceImages = data.referenceImages
      .map((img, i) => {
        const check = checks[i];
        return check.ok ? { public_id: img.public_id, url: check.url } : null;
      })
      .filter((x): x is ReferenceImage => x !== null);
  }

  // Details per type.
  const details: Record<string, string | number | null> = {};
  const detailRows: { label: string; value: string }[] = [];
  const add = (key: string, label: string, value: string | number | null | undefined) => {
    if (value === null || value === undefined || value === "") return;
    details[key] = value;
    detailRows.push({ label, value: String(value) });
  };
  if (data.type === "custom_cake") {
    add("occasion", "Повод", data.occasion);
    add("for_whom", "За кого / възраст", data.forWhom);
    add("servings", "Брой парчета", Number(data.servings));
    add("flavor", "Вкус / пълнеж", data.flavor);
    add("inscription", "Надпис", data.inscription);
    add("design", "Дизайн", data.design);
  } else if (data.type === "event") {
    add("kind", "Вид събитие", data.kind);
    add("guests", "Брой гости / деца", Number(data.guests));
    add("age", "Възраст", data.age);
  }

  const phone = normalizeBgPhone(data.phone);
  const email = data.email || null;
  const note = data.note || null;
  const type: OrderType = data.type;

  // Save.
  let saved = false;
  let id: string;
  if (db) {
    const { data: row, error } = await db
      .from("orders")
      .insert({
        type,
        customer_name: data.name,
        phone,
        email,
        pickup_date: pickupDate,
        pickup_time: pickupTime,
        items,
        estimated_total_cents: estimated,
        details,
        reference_images: referenceImages,
        customer_note: note,
        consent_at: new Date().toISOString(),
        ip_hash: ipHash,
      })
      .select("id")
      .single();
    if (error || !row) {
      console.error("[orders] insert failed", error?.message);
      id = fallbackId();
    } else {
      saved = true;
      id = String(row.id);
    }
  } else {
    id = fallbackId();
  }
  memoryRecord(`order:${ipHash}`);

  const number = orderNumber(id);
  const typeLabel = ORDER_TYPE_LABELS[type];
  const when = pickupDate
    ? `${formatDate(pickupDate)}${pickupTime ? `, ${pickupTime}` : ""}`
    : null;
  const emailOrder: EmailOrder = {
    number,
    typeLabel,
    name: data.name,
    phone,
    email,
    when,
    items: items.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      unit: i.unit,
      price: i.price_cents !== null ? formatPrice(i.price_cents * i.quantity) : null,
    })),
    total: estimated !== null ? formatPrice(estimated) : null,
    details: detailRows,
    images: referenceImages.map((r) => r.url),
    note,
    saved,
  };

  const subject = `Нова заявка ${number} · ${typeLabel}${pickupDate ? ` · ${formatShortDate(pickupDate)}` : ""}`;
  const mailed = await sendShopNotification(emailOrder, subject);

  if (!saved && !mailed) {
    return fail(`Не успяхме да изпратим заявката. ${callUs}`);
  }
  if (saved && !mailed) console.error(`[orders] ${number} saved, but the notification email failed`);

  after(() => sendCustomerConfirmation(emailOrder, settings.phone, ordersEmail || settings.email));

  return { ok: true, number, saved };
}

/** Number used when the database is not available: date-based, still unique enough for a phone call. */
function fallbackId(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `E${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}-${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}`;
}
