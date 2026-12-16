"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/components/admin/ui";
import { ALLERGENS, PRODUCT_UNITS } from "@/config/site";
import { bool, db, done, euroToCents, failed, NO_DB, revalidatePublic, str, strOrNull } from "@/lib/admin-helpers";
import { requireAdmin } from "@/lib/auth/session";
import { deleteImage } from "@/lib/cloudinary";
import { slugify } from "@/lib/format";

type Table = "categories" | "products" | "events";

async function uniqueSlug(table: Table, base: string, excludeId?: string): Promise<string> {
  const client = db()!;
  const root = slugify(base);
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    let q = client.from(table).select("id").eq("slug", candidate).limit(1);
    if (excludeId) q = q.neq("id", excludeId);
    const { data } = await q;
    if (!data || data.length === 0) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

/* ---------------- Categories ---------------- */

export async function saveCategory(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const name = str(fd, "name");
  if (name.length < 2) return failed("Провери полетата.", { name: "Напиши име на категорията." });
  const imageUrl = strOrNull(fd, "image_url");
  const imagePublicId = strOrNull(fd, "image_public_id");
  const row = {
    name,
    description: strOrNull(fd, "description"),
    is_visible: bool(fd, "is_visible"),
    image_url: imageUrl,
    image_public_id: imagePublicId,
  };

  if (id) {
    const { data: old } = await client.from("categories").select("image_public_id").eq("id", id).maybeSingle();
    const { error } = await client.from("categories").update(row).eq("id", id);
    if (error) return failed("Не успяхме да запазим.");
    if (old?.image_public_id && old.image_public_id !== imagePublicId) await deleteImage(old.image_public_id);
  } else {
    const { data: last } = await client.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const { error } = await client.from("categories").insert({
      ...row,
      slug: await uniqueSlug("categories", name),
      sort_order: (last?.[0]?.sort_order ?? 0) + 10,
    });
    if (error) return failed("Не успяхме да създадем категорията.");
  }
  revalidatePublic();
  return done(id ? "Запазено" : "Категорията е създадена");
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { count } = await client.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
  if ((count ?? 0) > 0) redirect(`/admin/menu?error=category-not-empty`);
  const { data } = await client.from("categories").select("image_public_id").eq("id", id).maybeSingle();
  await client.from("categories").delete().eq("id", id);
  await deleteImage(data?.image_public_id);
  revalidatePublic();
  redirect("/admin/menu");
}

const SORTABLE = [
  "categories",
  "products",
  "gallery_images",
  "faqs",
  "highlights",
  "cake_occasions",
  "cake_flavors",
  "desserts",
] as const;

export async function reorder(table: (typeof SORTABLE)[number], ids: string[]): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  if (!SORTABLE.includes(table)) return failed("Невалидна таблица.");
  const results = await Promise.all(
    ids.slice(0, 500).map((id, i) => client.from(table).update({ sort_order: (i + 1) * 10 }).eq("id", id)),
  );
  if (results.some((r) => r.error)) return failed("Подредбата не се запази.");
  revalidatePublic();
  return done("Подредбата е запазена");
}

/* ---------------- Products ---------------- */

export async function saveProduct(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const errors: Record<string, string> = {};

  const name = str(fd, "name");
  if (name.length < 2) errors.name = "Напиши име.";
  const categoryId = str(fd, "category_id");
  if (!categoryId) errors.category_id = "Избери категория.";
  const price = euroToCents(str(fd, "price"));
  if (Number.isNaN(price)) errors.price = "Цена като 5,50 (или празно за „Цена при запитване“).";
  const unit = str(fd, "unit");
  if (!(PRODUCT_UNITS as readonly string[]).includes(unit)) errors.unit = "Избери мерна единица.";
  const allergens = fd.getAll("allergens").map(String).filter((a) => (ALLERGENS as readonly string[]).includes(a));
  const tags = str(fd, "tags")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .slice(0, 8);
  if (Object.keys(errors).length) return failed("Провери отбелязаните полета.", errors);

  const imageUrl = strOrNull(fd, "image_url");
  const imagePublicId = strOrNull(fd, "image_public_id");
  const row = {
    category_id: categoryId,
    name,
    description: strOrNull(fd, "description"),
    price_cents: price,
    price_prefix: strOrNull(fd, "price_prefix"),
    unit,
    allergens,
    tags,
    image_url: imageUrl,
    image_public_id: imagePublicId,
    is_visible: bool(fd, "is_visible"),
    is_orderable: bool(fd, "is_orderable"),
    is_featured: bool(fd, "is_featured"),
    is_sample: false,
  };

  if (id) {
    const { data: old } = await client.from("products").select("image_public_id").eq("id", id).maybeSingle();
    const { error } = await client.from("products").update(row).eq("id", id);
    if (error) return failed("Не успяхме да запазим.");
    if (old?.image_public_id && old.image_public_id !== imagePublicId) await deleteImage(old.image_public_id);
    revalidatePublic();
    return done();
  }
  const { data: last } = await client
    .from("products")
    .select("sort_order")
    .eq("category_id", categoryId)
    .order("sort_order", { ascending: false })
    .limit(1);
  const { data: created, error } = await client
    .from("products")
    .insert({ ...row, slug: await uniqueSlug("products", name), sort_order: (last?.[0]?.sort_order ?? 0) + 10 })
    .select("id")
    .single();
  if (error || !created) return failed("Не успяхме да създадем продукта.");
  revalidatePublic();
  redirect(`/admin/menu/products/${created.id}?created=1`);
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data } = await client.from("products").select("image_public_id").eq("id", id).maybeSingle();
  await client.from("products").delete().eq("id", id);
  await deleteImage(data?.image_public_id);
  revalidatePublic();
  redirect("/admin/menu");
}

export async function duplicateProduct(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data: p } = await client.from("products").select("*").eq("id", id).maybeSingle();
  if (!p) return;
  const { data: created } = await client
    .from("products")
    .insert({
      category_id: p.category_id,
      name: `${p.name} (копие)`,
      slug: await uniqueSlug("products", `${p.name} kopie`),
      description: p.description,
      price_cents: p.price_cents,
      price_prefix: p.price_prefix,
      unit: p.unit,
      allergens: p.allergens,
      tags: p.tags,
      // The copy has no image: deleting one product must not delete the other's file.
      image_url: null,
      image_public_id: null,
      is_featured: false,
      is_visible: false,
      is_orderable: p.is_orderable,
      is_sample: false,
      sort_order: p.sort_order + 1,
    })
    .select("id")
    .single();
  revalidatePublic();
  if (created) redirect(`/admin/menu/products/${created.id}?created=1`);
}

export async function toggleProductFlag(id: string, flag: "is_visible" | "is_orderable" | "is_featured", value: boolean): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  if (!["is_visible", "is_orderable", "is_featured"].includes(flag)) return failed("Невалидно поле.");
  const { error } = await client.from("products").update({ [flag]: value }).eq("id", id);
  if (error) return failed("Не се запази.");
  revalidatePublic();
  return done();
}

export async function deleteAllSamples() {
  await requireAdmin();
  const client = db();
  if (!client) return;
  await client.from("products").delete().eq("is_sample", true);
  revalidatePublic();
  redirect("/admin/menu");
}
