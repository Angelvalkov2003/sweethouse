import type { Metadata } from "next";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminGallery } from "@/lib/data/admin";
import { GalleryManager } from "./GalleryManager";

export const metadata: Metadata = { title: "Галерия" };

export default async function AdminGalleryPage() {
  await requireAdmin();
  const images = await getAdminGallery();
  return (
    <AdminPage title="Галерия">
      {images === null ? (
        <EmptyState title="Галерията се управлява след настройка на Supabase.">
          Дотогава сайтът показва снимките от папка public/images.
        </EmptyState>
      ) : (
        <GalleryManager images={images} />
      )}
    </AdminPage>
  );
}
