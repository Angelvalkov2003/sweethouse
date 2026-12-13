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

/* ---------------- Highlights ---------------- */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export async function saveHighlight(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const errors: Record<string, string> = {};
  const title = str(fd, "title");
  if (title.length < 2) errors.title = "Напиши заглавие.";
  if (title.length > 80) errors.title = "До 80 знака.";
  const description = strOrNull(fd, "description");
  if (description && description.length > 220) errors.description = "До 220 знака – останалото е за Instagram.";
  const imageUrl = strOrNull(fd, "image_url");
  const imagePublicId = strOrNull(fd, "image_public_id");
  if (!imageUrl) errors.image = "Качи снимка.";
  else if (imagePublicId && !imagePublicId.startsWith("sweethouse/highlights/")) errors.image = "Качи снимката отново.";
  const linkUrl = strOrNull(fd, "link_url");
  if (linkUrl && !/^(\/|https:\/\/)/.test(linkUrl)) errors.link_url = "Започва с / (страница от сайта) или https://";
  const startsOn = strOrNull(fd, "starts_on");
  const endsOn = strOrNull(fd, "ends_on");
  if (startsOn && !ISO_DATE.test(startsOn)) errors.starts_on = "Избери дата.";
  if (endsOn && !ISO_DATE.test(endsOn)) errors.ends_on = "Избери дата.";
  if (startsOn && endsOn && endsOn < startsOn) errors.ends_on = "Краят е преди началото.";
  const price = euroToCents(str(fd, "price"));
  if (Number.isNaN(price)) errors.price = "Цена като 12,90 или празно.";
  if (Object.keys(errors).length) return failed("Провери отбелязаните полета.", errors);

  const row = {
    title,
    description,
    image_url: imageUrl!,
    image_public_id: imagePublicId,
    link_url: linkUrl,
    link_label: linkUrl ? strOrNull(fd, "link_label")?.slice(0, 40) ?? "Виж" : null,
    price_cents: price,
    starts_on: startsOn,
    ends_on: endsOn,
    is_visible: bool(fd, "is_visible"),
  };
  const writeHighlight = async (payload: Record<string, unknown>) => {
    if (id) return client.from("highlights").update(payload).eq("id", id);
    return client.from("highlights").insert(payload);
  };
  if (id) {
    const { data: old } = await client.from("highlights").select("image_public_id").eq("id", id).maybeSingle();
    let { error } = await writeHighlight(row);
    if (error && /price_cents/i.test(error.message ?? "")) {
      const { price_cents: _p, ...rest } = row;
      ({ error } = await writeHighlight(rest));
      if (!error) {
        if (old?.image_public_id && old.image_public_id !== imagePublicId) await deleteImage(old.image_public_id);
        revalidatePublic();
        return done("Запазено. За цена на акцентите пусни supabase/update-2026-12-13.sql.");
      }
    }
    if (error) return failed("Не успяхме да запазим.");
    if (old?.image_public_id && old.image_public_id !== imagePublicId) await deleteImage(old.image_public_id);
    revalidatePublic();
    return done();
  }
  const { data: first } = await client.from("highlights").select("sort_order").order("sort_order").limit(1);
  const sort_order = (first?.[0]?.sort_order ?? 10) - 10;
  let { error } = await writeHighlight({ ...row, sort_order });
  if (error && /price_cents/i.test(error.message ?? "")) {
    const { price_cents: _p, ...rest } = row;
    ({ error } = await writeHighlight({ ...rest, sort_order }));
  }
  if (error) return failed("Не успяхме да добавим акцента.");
  revalidatePublic();
  redirect("/admin/highlights");
}

export async function deleteHighlight(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data } = await client.from("highlights").select("image_public_id").eq("id", id).maybeSingle();
  await client.from("highlights").delete().eq("id", id);
  await deleteImage(data?.image_public_id);
  revalidatePublic();
  redirect("/admin/highlights");
}

/* ---------------- Custom cakes page ---------------- */

export async function saveCakesPage(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const errors: Record<string, string> = {};
  const title = str(fd, "cakes_title");
  if (title.length < 3) errors.cakes_title = "Напиши заглавие.";
  if (title.length > 80) errors.cakes_title = "До 80 знака.";
  const intro = str(fd, "cakes_intro");
  if (intro.length > 600) errors.cakes_intro = "До 600 знака.";
  const tips = str(fd, "cakes_tips").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (tips.length > 8) errors.cakes_tips = "До 8 реда.";
  if (tips.some((t) => t.length > 200)) errors.cakes_tips = "Всеки ред – до 200 знака.";
  const imageUrl = strOrNull(fd, "cakes_image_url");
  const imagePublicId = strOrNull(fd, "cakes_image_public_id");
  if (imageUrl && (!imageUrl.startsWith("https://res.cloudinary.com/") || (imagePublicId && !imagePublicId.startsWith("sweethouse/cakes/")))) {
    errors.cakes_image = "Качи снимката отново.";
  }
  if (Object.keys(errors).length) return failed("Провери отбелязаните полета.", errors);

  const { data: old } = await client.from("site_settings").select("cakes_image_public_id").eq("id", 1).maybeSingle();
  const { error } = await client
    .from("site_settings")
    .update({
      cakes_title: title,
      cakes_intro: intro,
      cakes_tips: [...new Set(tips)],
      cakes_image_url: imageUrl,
      cakes_image_public_id: imageUrl ? imagePublicId : null,
    })
    .eq("id", 1);
  if (error) return failed("Не успяхме да запазим.");
  if (old?.cakes_image_public_id && old.cakes_image_public_id !== imagePublicId) await deleteImage(old.cakes_image_public_id);
  revalidatePublic();
  return done();
}

export async function saveCakeOccasion(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const errors: Record<string, string> = {};
  const title = str(fd, "title");
  if (title.length < 2) errors.title = "Напиши заглавие.";
  if (title.length > 60) errors.title = "До 60 знака.";
  const description = strOrNull(fd, "description");
  if (description && description.length > 200) errors.description = "До 200 знака.";
  const imageUrl = strOrNull(fd, "image_url");
  const imagePublicId = strOrNull(fd, "image_public_id");
  if (imagePublicId && !imagePublicId.startsWith("sweethouse/cakes/")) errors.image = "Качи снимката отново.";
  if (Object.keys(errors).length) return failed("Провери полетата.", errors);
  const row = { title, description, image_url: imageUrl, image_public_id: imageUrl ? imagePublicId : null, is_visible: bool(fd, "is_visible") };
  if (id) {
    const { data: old } = await client.from("cake_occasions").select("image_public_id").eq("id", id).maybeSingle();
    const { error } = await client.from("cake_occasions").update(row).eq("id", id);
    if (error) return failed("Не успяхме да запазим.");
    if (old?.image_public_id && old.image_public_id !== row.image_public_id) await deleteImage(old.image_public_id);
  } else {
    const { data: last } = await client.from("cake_occasions").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const { error } = await client.from("cake_occasions").insert({ ...row, sort_order: (last?.[0]?.sort_order ?? 0) + 10 });
    if (error) return failed("Не успяхме да добавим повода.");
  }
  revalidatePublic();
  return done(id ? "Запазено" : "Поводът е добавен");
}

export async function deleteCakeOccasion(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data } = await client.from("cake_occasions").select("image_public_id").eq("id", id).maybeSingle();
  await client.from("cake_occasions").delete().eq("id", id);
  await deleteImage(data?.image_public_id);
  revalidatePublic();
  redirect("/admin/cakes");
}

export async function saveCakeFlavor(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const errors: Record<string, string> = {};
  const name = str(fd, "name");
  if (name.length < 2) errors.name = "Напиши името на вкуса.";
  if (name.length > 80) errors.name = "До 80 знака.";
  const description = strOrNull(fd, "description");
  if (description && description.length > 240) errors.description = "До 240 знака.";
  const imageUrl = strOrNull(fd, "image_url");
  const imagePublicId = strOrNull(fd, "image_public_id");
  if (imageUrl && imagePublicId && !imagePublicId.startsWith("sweethouse/cakes/")) errors.image = "Качи снимката отново.";
  if (Object.keys(errors).length) return failed("Провери полетата.", errors);
  const row = {
    name,
    description,
    image_url: imageUrl,
    image_public_id: imageUrl ? imagePublicId : null,
    is_visible: bool(fd, "is_visible"),
  };
  if (id) {
    const { data: old } = await client.from("cake_flavors").select("image_public_id").eq("id", id).maybeSingle();
    const { error } = await client.from("cake_flavors").update(row).eq("id", id);
    if (error) return failed("Не успяхме да запазим. Ако качваш снимка, пусни SQL обновяването за вкусовете.");
    if (old?.image_public_id && old.image_public_id !== row.image_public_id) await deleteImage(old.image_public_id);
  } else {
    const { data: last } = await client.from("cake_flavors").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const { error } = await client.from("cake_flavors").insert({ ...row, sort_order: (last?.[0]?.sort_order ?? 0) + 10 });
    if (error) return failed("Не успяхме да добавим вкуса.");
  }
  revalidatePublic();
  return done(id ? "Запазено" : "Вкусът е добавен");
}

export async function deleteCakeFlavor(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data } = await client.from("cake_flavors").select("image_public_id").eq("id", id).maybeSingle();
  await client.from("cake_flavors").delete().eq("id", id);
  await deleteImage(data?.image_public_id);
  revalidatePublic();
  redirect("/admin/cakes");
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
  const highlightsTitle = str(fd, "highlights_title") || "Акценти на седмицата";
  if (highlightsTitle.length > 60) errors.highlights_title = "До 60 знака.";
  const quickTitle = str(fd, "quick_title") || "Поръчай за вкъщи";
  if (quickTitle.length > 60) errors.quick_title = "До 60 знака.";
  const quickIntro = strOrNull(fd, "quick_intro");
  if (quickIntro && quickIntro.length > 240) errors.quick_intro = "До 240 знака.";
  const deliveryTitle = str(fd, "delivery_title") || "Доставки и срокове";
  if (deliveryTitle.length > 80) errors.delivery_title = "До 80 знака.";
  const deliveryText = strOrNull(fd, "delivery_text");
  if (deliveryText && deliveryText.length > 4000) errors.delivery_text = "До 4000 знака.";
  const heroAsset = (name: "hero_video" | "hero_image") => {
    const url = strOrNull(fd, `${name}_url`);
    const publicId = strOrNull(fd, `${name}_public_id`);
    if (!url) return { url: null, publicId: null };
    if (!url.startsWith("https://res.cloudinary.com/") || (publicId && !publicId.startsWith("sweethouse/hero/"))) {
      errors[name] = "Качи файла отново.";
    }
    return { url, publicId };
  };
  const heroVideo = heroAsset("hero_video");
  const heroImage = heroAsset("hero_image");
  const row = {
    phone,
    email,
    address,
    highlights_title: highlightsTitle,
    quick_title: quickTitle,
    quick_intro: quickIntro,
    menu_enabled: bool(fd, "menu_enabled"),
    hero_video_url: heroVideo.url,
    hero_video_public_id: heroVideo.publicId,
    hero_image_url: heroImage.url,
    hero_image_public_id: heroImage.publicId,
    maps_url: urlOrNull("maps_url"),
    instagram_url: urlOrNull("instagram_url"),
    facebook_url: urlOrNull("facebook_url"),
    tiktok_url: urlOrNull("tiktok_url"),
    parking_note: strOrNull(fd, "parking_note"),
    delivery_title: deliveryTitle,
    delivery_text: deliveryText,
    promo_text: strOrNull(fd, "promo_text"),
    promo_sticker: strOrNull(fd, "promo_sticker")?.slice(0, 8) ?? null,
    promo_enabled: bool(fd, "promo_enabled"),
    opening_hours: hours,
    min_lead_days: minLead,
    custom_cake_lead_days: cakeLead,
    orders_enabled: bool(fd, "orders_enabled"),
  };
  if (Object.keys(errors).length) return failed("Провери отбелязаните полета.", errors);
  const { data: old } = await client
    .from("site_settings")
    .select("hero_video_public_id, hero_image_public_id")
    .eq("id", 1)
    .maybeSingle();
  let { error } = await client.from("site_settings").upsert({ id: 1, ...row });
  // Live DB may not have delivery_* yet – keep the rest of the settings and ask for the SQL patch.
  let deliveryPending = false;
  if (error && /delivery_/i.test(error.message ?? "")) {
    const { delivery_title: _t, delivery_text: _x, ...rest } = row;
    ({ error } = await client.from("site_settings").upsert({ id: 1, ...rest }));
    deliveryPending = !error;
  }
  if (error) return failed("Не успяхме да запазим.");
  if (old?.hero_video_public_id && old.hero_video_public_id !== row.hero_video_public_id) {
    await deleteImage(old.hero_video_public_id, "video");
  }
  if (old?.hero_image_public_id && old.hero_image_public_id !== row.hero_image_public_id) {
    await deleteImage(old.hero_image_public_id);
  }
  revalidatePublic();
  if (deliveryPending) {
    return done("Запазено. За „Доставки“ пусни supabase/update-2026-12-13.sql в Supabase.");
  }
  return done();
}
