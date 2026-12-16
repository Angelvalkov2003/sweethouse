/**
 * Rebuild supabase/database.sql seed from scripts/.tmp/live-dump.json
 * (run scripts/export-live-db.mjs first).
 *
 * Content tables only — skips orders and admin_login_attempts (PII / ops).
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dumpPath = path.join(root, "scripts", ".tmp", "live-dump.json");
const sqlPath = path.join(root, "supabase", "database.sql");

if (!fs.existsSync(dumpPath)) {
  console.error("Missing live dump. Run: node scripts/export-live-db.mjs");
  process.exit(1);
}

const dump = JSON.parse(fs.readFileSync(dumpPath, "utf8"));
const schemaSql = fs.readFileSync(sqlPath, "utf8");
const marker = "-- ---------------------------------------------------------------------\n-- 6. Начални данни";
const markerIdx = schemaSql.indexOf(marker);
if (markerIdx < 0) {
  console.error("Could not find seed section marker in database.sql");
  process.exit(1);
}
const schemaOnly = schemaSql.slice(0, markerIdx).trimEnd();

function sqlStr(v) {
  if (v == null) return "null";
  return `'${String(v).replace(/'/g, "''")}'`;
}

function sqlBool(v) {
  return v ? "true" : "false";
}

function sqlNum(v) {
  return v == null ? "null" : String(v);
}

function sqlTs(v) {
  return v == null ? "null" : `${sqlStr(v)}::timestamptz`;
}

function sqlDate(v) {
  return v == null ? "null" : `${sqlStr(v)}::date`;
}

function sqlTextArray(arr) {
  if (!arr || arr.length === 0) return "'{}'::text[]";
  return `array[${arr.map(sqlStr).join(", ")}]`;
}

function sqlJsonb(v) {
  return `${sqlStr(JSON.stringify(v))}::jsonb`;
}

function bySort(a, b) {
  const so = (a.sort_order ?? 0) - (b.sort_order ?? 0);
  if (so !== 0) return so;
  return String(a.name ?? a.title ?? a.question ?? a.id).localeCompare(
    String(b.name ?? b.title ?? b.question ?? b.id),
    "bg",
  );
}

const lines = [];
const stamp = new Date().toISOString().slice(0, 10);

lines.push(marker);
lines.push("--    Snapshot от живата база (съдържанието от админ панела).");
lines.push(`--    Експортирано: ${stamp}. Без orders / admin_login_attempts.`);
lines.push("-- ---------------------------------------------------------------------");
lines.push("");

// --- site_settings ---
const s = dump.site_settings[0];
lines.push("insert into public.site_settings (");
lines.push("  id, phone, email, address, maps_url, opening_hours,");
lines.push("  instagram_url, facebook_url, tiktok_url, parking_note,");
lines.push("  promo_text, promo_sticker, promo_enabled,");
lines.push("  min_lead_days, custom_cake_lead_days, orders_enabled,");
lines.push("  menu_enabled, quick_title, quick_intro,");
lines.push("  cakes_title, cakes_intro, cakes_image_url, cakes_image_public_id, cakes_tips,");
lines.push("  hero_video_url, hero_video_public_id, hero_image_url, hero_image_public_id,");
lines.push("  highlights_title, delivery_title, delivery_text, updated_at");
lines.push(") values (");
lines.push(`  1,`);
lines.push(`  ${sqlStr(s.phone)},`);
lines.push(`  ${sqlStr(s.email)},`);
lines.push(`  ${sqlStr(s.address)},`);
lines.push(`  ${sqlStr(s.maps_url)},`);
lines.push(`  ${sqlJsonb(s.opening_hours)},`);
lines.push(`  ${sqlStr(s.instagram_url)},`);
lines.push(`  ${sqlStr(s.facebook_url)},`);
lines.push(`  ${sqlStr(s.tiktok_url)},`);
lines.push(`  ${sqlStr(s.parking_note)},`);
lines.push(`  ${sqlStr(s.promo_text)},`);
lines.push(`  ${sqlStr(s.promo_sticker)},`);
lines.push(`  ${sqlBool(s.promo_enabled)},`);
lines.push(`  ${sqlNum(s.min_lead_days)},`);
lines.push(`  ${sqlNum(s.custom_cake_lead_days)},`);
lines.push(`  ${sqlBool(s.orders_enabled)},`);
lines.push(`  ${sqlBool(s.menu_enabled)},`);
lines.push(`  ${sqlStr(s.quick_title)},`);
lines.push(`  ${sqlStr(s.quick_intro)},`);
lines.push(`  ${sqlStr(s.cakes_title)},`);
lines.push(`  ${sqlStr(s.cakes_intro)},`);
lines.push(`  ${sqlStr(s.cakes_image_url)},`);
lines.push(`  ${sqlStr(s.cakes_image_public_id)},`);
lines.push(`  ${sqlTextArray(s.cakes_tips)},`);
lines.push(`  ${sqlStr(s.hero_video_url)},`);
lines.push(`  ${sqlStr(s.hero_video_public_id)},`);
lines.push(`  ${sqlStr(s.hero_image_url)},`);
lines.push(`  ${sqlStr(s.hero_image_public_id)},`);
lines.push(`  ${sqlStr(s.highlights_title)},`);
lines.push(`  ${sqlStr(s.delivery_title)},`);
lines.push(`  ${sqlStr(s.delivery_text)},`);
lines.push(`  ${sqlTs(s.updated_at)}`);
lines.push(");");
lines.push("");

// --- categories ---
const categories = [...dump.categories].sort(bySort);
lines.push("insert into public.categories (");
lines.push("  id, name, slug, description, image_url, image_public_id,");
lines.push("  sort_order, is_visible, created_at, updated_at");
lines.push(") values");
categories.forEach((c, i) => {
  const comma = i < categories.length - 1 ? "," : ";";
  lines.push(
    `  (${sqlStr(c.id)}::uuid, ${sqlStr(c.name)}, ${sqlStr(c.slug)}, ${sqlStr(c.description)}, ${sqlStr(c.image_url)}, ${sqlStr(c.image_public_id)}, ${sqlNum(c.sort_order)}, ${sqlBool(c.is_visible)}, ${sqlTs(c.created_at)}, ${sqlTs(c.updated_at)})${comma}`,
  );
});
lines.push("");

// --- products ---
const products = [...dump.products].sort(bySort);
lines.push("insert into public.products (");
lines.push("  id, category_id, name, slug, description, price_cents, price_prefix, unit,");
lines.push("  allergens, tags, image_url, image_public_id,");
lines.push("  is_featured, is_visible, is_orderable, is_sample, sort_order,");
lines.push("  created_at, updated_at");
lines.push(") values");
products.forEach((p, i) => {
  const comma = i < products.length - 1 ? "," : ";";
  lines.push(
    [
      `  (`,
      `${sqlStr(p.id)}::uuid, ${sqlStr(p.category_id)}::uuid, ${sqlStr(p.name)}, ${sqlStr(p.slug)}, ${sqlStr(p.description)}, `,
      `${sqlNum(p.price_cents)}, ${sqlStr(p.price_prefix)}, ${sqlStr(p.unit)}, `,
      `${sqlTextArray(p.allergens)}, ${sqlTextArray(p.tags)}, ${sqlStr(p.image_url)}, ${sqlStr(p.image_public_id)}, `,
      `${sqlBool(p.is_featured)}, ${sqlBool(p.is_visible)}, ${sqlBool(p.is_orderable)}, ${sqlBool(p.is_sample)}, ${sqlNum(p.sort_order)}, `,
      `${sqlTs(p.created_at)}, ${sqlTs(p.updated_at)}`,
      `)${comma}`,
    ].join(""),
  );
});
lines.push("");

// --- events ---
const events = [...dump.events].sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));
if (events.length) {
  lines.push("insert into public.events (");
  lines.push("  id, title, slug, description, starts_at, ends_at, price_cents,");
  lines.push("  image_url, image_public_id, capacity, is_visible, created_at, updated_at");
  lines.push(") values");
  events.forEach((e, i) => {
    const comma = i < events.length - 1 ? "," : ";";
    lines.push(
      `  (${sqlStr(e.id)}::uuid, ${sqlStr(e.title)}, ${sqlStr(e.slug)}, ${sqlStr(e.description)}, ${sqlTs(e.starts_at)}, ${sqlTs(e.ends_at)}, ${sqlNum(e.price_cents)}, ${sqlStr(e.image_url)}, ${sqlStr(e.image_public_id)}, ${sqlNum(e.capacity)}, ${sqlBool(e.is_visible)}, ${sqlTs(e.created_at)}, ${sqlTs(e.updated_at)})${comma}`,
    );
  });
  lines.push("");
}

// --- gallery ---
const gallery = [...dump.gallery_images].sort(bySort);
lines.push("insert into public.gallery_images (");
lines.push("  id, url, public_id, alt, sort_order, is_visible, created_at, updated_at");
lines.push(") values");
gallery.forEach((g, i) => {
  const comma = i < gallery.length - 1 ? "," : ";";
  lines.push(
    `  (${sqlStr(g.id)}::uuid, ${sqlStr(g.url)}, ${sqlStr(g.public_id)}, ${sqlStr(g.alt)}, ${sqlNum(g.sort_order)}, ${sqlBool(g.is_visible)}, ${sqlTs(g.created_at)}, ${sqlTs(g.updated_at)})${comma}`,
  );
});
lines.push("");

// --- highlights ---
const highlights = [...dump.highlights].sort(bySort);
lines.push("insert into public.highlights (");
lines.push("  id, title, description, image_url, image_public_id, link_url, link_label,");
lines.push("  price_cents, starts_on, ends_on, sort_order, is_visible, created_at, updated_at");
lines.push(") values");
highlights.forEach((h, i) => {
  const comma = i < highlights.length - 1 ? "," : ";";
  lines.push(
    `  (${sqlStr(h.id)}::uuid, ${sqlStr(h.title)}, ${sqlStr(h.description)}, ${sqlStr(h.image_url)}, ${sqlStr(h.image_public_id)}, ${sqlStr(h.link_url)}, ${sqlStr(h.link_label)}, ${sqlNum(h.price_cents)}, ${sqlDate(h.starts_on)}, ${sqlDate(h.ends_on)}, ${sqlNum(h.sort_order)}, ${sqlBool(h.is_visible)}, ${sqlTs(h.created_at)}, ${sqlTs(h.updated_at)})${comma}`,
  );
});
lines.push("");

// --- cake_occasions ---
const occasions = [...dump.cake_occasions].sort(bySort);
lines.push("insert into public.cake_occasions (");
lines.push("  id, title, description, image_url, image_public_id, sort_order, is_visible, created_at, updated_at");
lines.push(") values");
occasions.forEach((o, i) => {
  const comma = i < occasions.length - 1 ? "," : ";";
  lines.push(
    `  (${sqlStr(o.id)}::uuid, ${sqlStr(o.title)}, ${sqlStr(o.description)}, ${sqlStr(o.image_url)}, ${sqlStr(o.image_public_id)}, ${sqlNum(o.sort_order)}, ${sqlBool(o.is_visible)}, ${sqlTs(o.created_at)}, ${sqlTs(o.updated_at)})${comma}`,
  );
});
lines.push("");

// --- cake_flavors ---
const flavors = [...dump.cake_flavors].sort(bySort);
lines.push("insert into public.cake_flavors (");
lines.push("  id, name, description, image_url, image_public_id, sort_order, is_visible, created_at, updated_at");
lines.push(") values");
flavors.forEach((f, i) => {
  const comma = i < flavors.length - 1 ? "," : ";";
  lines.push(
    `  (${sqlStr(f.id)}::uuid, ${sqlStr(f.name)}, ${sqlStr(f.description)}, ${sqlStr(f.image_url)}, ${sqlStr(f.image_public_id)}, ${sqlNum(f.sort_order)}, ${sqlBool(f.is_visible)}, ${sqlTs(f.created_at)}, ${sqlTs(f.updated_at)})${comma}`,
  );
});
lines.push("");

// --- faqs ---
const faqs = [...dump.faqs].sort(bySort);
lines.push("insert into public.faqs (");
lines.push("  id, question, answer, sort_order, is_visible, created_at, updated_at");
lines.push(") values");
faqs.forEach((f, i) => {
  const comma = i < faqs.length - 1 ? "," : ";";
  lines.push(
    `  (${sqlStr(f.id)}::uuid, ${sqlStr(f.question)}, ${sqlStr(f.answer)}, ${sqlNum(f.sort_order)}, ${sqlBool(f.is_visible)}, ${sqlTs(f.created_at)}, ${sqlTs(f.updated_at)})${comma}`,
  );
});
lines.push("");
lines.push("commit;");
lines.push("");

const out = `${schemaOnly}\n\n${lines.join("\n")}`;
fs.writeFileSync(sqlPath, out);
console.error(
  `Wrote ${sqlPath} (${categories.length} categories, ${products.length} products, ${events.length} events, ${gallery.length} gallery, ${highlights.length} highlights, ${occasions.length} occasions, ${flavors.length} flavors, ${faqs.length} faqs)`,
);
