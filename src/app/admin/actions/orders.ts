"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/components/admin/ui";
import { db, done, failed, NO_DB, str } from "@/lib/admin-helpers";
import { requireAdmin } from "@/lib/auth/session";
import { deleteImage } from "@/lib/cloudinary";
import { ORDER_STATUSES, type OrderStatus, type ReferenceImage } from "@/types/database";

export async function updateOrder(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const client = db();
  if (!client) return NO_DB;
  const id = Number(str(fd, "id"));
  const status = str(fd, "status") as OrderStatus;
  if (!Number.isInteger(id) || !ORDER_STATUSES.includes(status)) return failed("Невалидни данни.");
  const adminNote = str(fd, "admin_note").slice(0, 2000) || null;
  const { error } = await client.from("orders").update({ status, admin_note: adminNote }).eq("id", id);
  if (error) return failed("Не успяхме да запазим. Опитай пак.");
  revalidatePath("/admin", "layout");
  return done();
}

export async function setOrderStatus(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = Number(str(fd, "id"));
  const status = str(fd, "status") as OrderStatus;
  if (!Number.isInteger(id) || !ORDER_STATUSES.includes(status)) return;
  await client.from("orders").update({ status }).eq("id", id);
  revalidatePath("/admin", "layout");
}

export async function deleteOrder(fd: FormData) {
  await requireAdmin();
  const client = db();
  if (!client) return;
  const id = Number(str(fd, "id"));
  if (!Number.isInteger(id)) return;
  const { data } = await client.from("orders").select("reference_images").eq("id", id).maybeSingle();
  await client.from("orders").delete().eq("id", id);
  for (const img of ((data?.reference_images ?? []) as ReferenceImage[])) await deleteImage(img.public_id);
  revalidatePath("/admin", "layout");
  redirect("/admin/orders");
}
