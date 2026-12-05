"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/components/admin/ui";
import { bool, db, done, euroToCents, failed, NO_DB, revalidatePublic, str, strOrNull } from "@/lib/admin-helpers";
import { requireAdmin } from "@/lib/auth/session";
import { deleteImage } from "@/lib/cloudinary";
import { slugify } from "@/lib/format";
import type { OpeningHoursDay } from "@/types/database";

/* ---------------- Events ---------------- */

/** "2026-12-20" + "16:00" in Sofia → ISO string. */
function sofiaToIso(date: string, time: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const guess = new Date(`${date}T${time}:00Z`);
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Sofia",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(guess);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asSofia = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  const offset = asSofia - guess.getTime();
  return new Date(guess.getTime() - offset).toISOString();
}

export async function saveEvent(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const errors: Record<string, string> = {};
  const title = str(fd, "title");
  if (title.length < 2) errors.title = "Напиши заглавие.";
  const startsAt = sofiaToIso(str(fd, "date"), str(fd, "start_time"));
  if (!startsAt) errors.date = "Избери дата и начален час.";
  const endTime = str(fd, "end_time");
  const endsAt = endTime ? sofiaToIso(str(fd, "date"), endTime) : null;
  if (startsAt && endsAt && endsAt < startsAt) errors.end_time = "Краят е преди началото.";
  const price = euroToCents(str(fd, "price"));
  if (Number.isNaN(price)) errors.price = "Цена като 15,00 или празно.";
  const capacityRaw = str(fd, "capacity");
  const capacity = capacityRaw ? Number(capacityRaw) : null;
  if (capacity !== null && (!Number.isInteger(capacity) || capacity < 1)) errors.capacity = "Цяло число или празно.";
  if (Object.keys(errors).length) return failed("Провери отбелязаните полета.", errors);

  const imageUrl = strOrNull(fd, "image_url");
  const imagePublicId = strOrNull(fd, "image_public_id");
  const row = {
    title,
    description: strOrNull(fd, "description"),
    starts_at: startsAt,
    ends_at: endsAt,
    price_cents: price,
    capacity,
    image_url: imageUrl,
    image_public_id: imagePublicId,
    is_visible: bool(fd, "is_visible"),
  };
  if (id) {
    const { data: old } = await client.from("events").select("image_public_id").eq("id", id).maybeSingle();
    const { error } = await client.from("events").update(row).eq("id", id);
    if (error) return failed("Не успяхме да запазим.");
    if (old?.image_public_id && old.image_public_id !== imagePublicId) await deleteImage(old.image_public_id);
    revalidatePublic();
    return done();
  }
  const { error } = await client.from("events").insert({ ...row, slug: `${slugify(title)}-${Date.now().toString(36)}` });
  if (error) return failed("Не успяхме да създадем събитието.");
  revalidatePublic();
  redirect("/admin/events");
}

export async function deleteEvent(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data } = await client.from("events").select("image_public_id").eq("id", id).maybeSingle();
  await client.from("events").delete().eq("id", id);
  await deleteImage(data?.image_public_id);
  revalidatePublic();
  redirect("/admin/events");
}

/* ---------------- Gallery ---------------- */

export async function addGalleryImages(images: { url: string; public_id: string; alt: string }[]): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const valid = images.filter(
    (i) => i.url.startsWith("https://res.cloudinary.com/") && i.public_id.startsWith("sweethouse/gallery/") && i.alt.trim().length > 0,
  );
  if (valid.length !== images.length) return failed("Всяка снимка трябва да има описание (alt текст).");
  const { data: last } = await client.from("gallery_images").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const base = last?.[0]?.sort_order ?? 0;
  const { error } = await client
    .from("gallery_images")
    .insert(valid.map((i, n) => ({ url: i.url, public_id: i.public_id, alt: i.alt.trim().slice(0, 200), sort_order: base + (n + 1) * 10 })));
  if (error) return failed("Не успяхме да запазим снимките.");
  revalidatePublic();
  return done(`Добавени: ${valid.length}`);
}

export async function updateGalleryImage(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const alt = str(fd, "alt");
  if (!alt) return failed("Описанието е задължително.", { alt: "Опиши снимката с няколко думи." });
  const { error } = await client
    .from("gallery_images")
    .update({ alt: alt.slice(0, 200), is_visible: bool(fd, "is_visible") })
    .eq("id", str(fd, "id"));
  if (error) return failed("Не успяхме да запазим.");
  revalidatePublic();
  return done();
}

export async function deleteGalleryImage(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data } = await client.from("gallery_images").select("public_id").eq("id", id).maybeSingle();
  await client.from("gallery_images").delete().eq("id", id);
  await deleteImage(data?.public_id);
  revalidatePublic();
  redirect("/admin/gallery");
}

/* ---------------- FAQs ---------------- */

export async function saveFaq(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const question = str(fd, "question");
  const answer = str(fd, "answer");
  const errors: Record<string, string> = {};
  if (question.length < 3) errors.question = "Напиши въпроса.";
  if (answer.length < 3) errors.answer = "Напиши отговора.";
  if (Object.keys(errors).length) return failed("Провери полетата.", errors);
  const row = { question, answer, is_visible: bool(fd, "is_visible") };
  if (id) {
    const { error } = await client.from("faqs").update(row).eq("id", id);
    if (error) return failed("Не успяхме да запазим.");
  } else {
    const { data: last } = await client.from("faqs").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const { error } = await client.from("faqs").insert({ ...row, sort_order: (last?.[0]?.sort_order ?? 0) + 10 });
    if (error) return failed("Не успяхме да добавим въпроса.");
  }
  revalidatePublic();
  return done(id ? "Запазено" : "Въпросът е добавен");
}

export async function deleteFaq(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  await client.from("faqs").delete().eq("id", str(fd, "id"));
  revalidatePublic();
  redirect("/admin/faqs");
}

/* ---------------- Settings ---------------- */

export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const errors: Record<string, string> = {};
  const phone = str(fd, "phone");
  const email = str(fd, "email");
  const address = str(fd, "address");
  if (phone.length < 6) errors.phone = "Напиши телефон.";
  if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Провери имейла.";
  if (address.length < 5) errors.address = "Напиши адрес.";

  const hours: OpeningHoursDay[] = [];
  for (let day = 1; day <= 7; day++) {
    const closed = bool(fd, `closed_${day}`);
    const open = str(fd, `open_${day}`) || "08:00";
    const close = str(fd, `close_${day}`) || "20:00";
    if (!closed && (!/^\d{2}:\d{2}$/.test(open) || !/^\d{2}:\d{2}$/.test(close) || open >= close)) {
      errors[`hours_${day}`] = "Провери часовете.";
    }
    hours.push({ day, open, close, closed });
  }
  const minLead = Number(str(fd, "min_lead_days"));
  const cakeLead = Number(str(fd, "custom_cake_lead_days"));
  if (!Number.isInteger(minLead) || minLead < 0 || minLead > 60) errors.min_lead_days = "От 0 до 60.";
  if (!Number.isInteger(cakeLead) || cakeLead < 0 || cakeLead > 90) errors.custom_cake_lead_days = "От 0 до 90.";
  const urlOrNull = (name: string) => {
    const v = strOrNull(fd, name);
    if (v && !/^https?:\/\//.test(v)) errors[name] = "Линкът трябва да започва с https://";
    return v;
  };
  const row = {
    phone,
    email,
    address,
    maps_url: urlOrNull("maps_url"),
    instagram_url: urlOrNull("instagram_url"),
    facebook_url: urlOrNull("facebook_url"),
    parking_note: strOrNull(fd, "parking_note"),
    promo_text: strOrNull(fd, "promo_text"),
    promo_sticker: strOrNull(fd, "promo_sticker")?.slice(0, 8) ?? null,
    promo_enabled: bool(fd, "promo_enabled"),
    opening_hours: hours,
    min_lead_days: minLead,
    custom_cake_lead_days: cakeLead,
    orders_enabled: bool(fd, "orders_enabled"),
  };
  if (Object.keys(errors).length) return failed("Провери отбелязаните полета.", errors);
  const { error } = await client.from("site_settings").upsert({ id: 1, ...row });
  if (error) return failed("Не успяхме да запазим.");
  revalidatePublic();
  return done();
}
