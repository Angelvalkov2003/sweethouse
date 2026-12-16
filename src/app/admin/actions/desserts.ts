"use server";

import { redirect } from "next/navigation";
import type { ActionState } from "@/components/admin/ui";
import { ALLERGENS, PRODUCT_UNITS } from "@/config/site";
import { bool, db, done, euroToCents, failed, NO_DB, revalidatePublic, str, strOrNull } from "@/lib/admin-helpers";
import { requireAdmin } from "@/lib/auth/session";
import { deleteImage } from "@/lib/cloudinary";
import { slugify } from "@/lib/format";

async function uniqueDessertSlug(base: string, excludeId?: string): Promise<string> {
  const client = db()!;
  const root = slugify(base);
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    let q = client.from("desserts").select("id").eq("slug", candidate).limit(1);
    if (excludeId) q = q.neq("id", excludeId);
    const { data } = await q;
    if (!data || data.length === 0) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function saveDessert(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = strOrNull(fd, "id");
  const errors: Record<string, string> = {};

  const name = str(fd, "name");
  if (name.length < 2) errors.name = "Напиши име.";
  const description = strOrNull(fd, "description");
  const weightLabel = strOrNull(fd, "weight_label");
  if (weightLabel && weightLabel.length > 40) errors.weight_label = "До 40 знака.";
  const price = euroToCents(str(fd, "price"));
  if (Number.isNaN(price)) errors.price = "Цена като 5,50 (или празно).";
  const unit = str(fd, "unit") || "бр.";
  if (!(PRODUCT_UNITS as readonly string[]).includes(unit)) errors.unit = "Избери мерна единица.";
  const allergens = fd.getAll("allergens").map(String).filter((a) => (ALLERGENS as readonly string[]).includes(a));
  const imageUrl = strOrNull(fd, "image_url");
  const imagePublicId = strOrNull(fd, "image_public_id");
  if (imagePublicId && !imagePublicId.startsWith("sweethouse/desserts/")) errors.image = "Качи снимката отново.";
  if (Object.keys(errors).length) return failed("Провери отбелязаните полета.", errors);

  const row = {
    name,
    description,
    weight_label: weightLabel,
    price_cents: price,
    price_prefix: strOrNull(fd, "price_prefix"),
    unit,
    allergens,
    image_url: imageUrl,
    image_public_id: imagePublicId,
    is_visible: bool(fd, "is_visible"),
    is_orderable: bool(fd, "is_orderable"),
  };

  if (id) {
    const { data: old } = await client.from("desserts").select("image_public_id, name").eq("id", id).maybeSingle();
    const slug = old?.name === name ? undefined : await uniqueDessertSlug(name, id);
    const { error } = await client.from("desserts").update(slug ? { ...row, slug } : row).eq("id", id);
    if (error) return failed("Не успяхме да запазим.");
    if (old?.image_public_id && old.image_public_id !== imagePublicId) await deleteImage(old.image_public_id);
    revalidatePublic();
    return done();
  }

  const { data: last } = await client.from("desserts").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const { error } = await client.from("desserts").insert({
    ...row,
    slug: await uniqueDessertSlug(name),
    sort_order: (last?.[0]?.sort_order ?? 0) + 10,
  });
  if (error) return failed("Не успяхме да добавим десерта.");
  revalidatePublic();
  redirect("/admin/desserts");
}

export async function deleteDessert(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = str(fd, "id");
  const { data } = await client.from("desserts").select("image_public_id").eq("id", id).maybeSingle();
  await client.from("desserts").delete().eq("id", id);
  await deleteImage(data?.image_public_id);
  revalidatePublic();
  redirect("/admin/desserts");
}
