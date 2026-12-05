import type { Metadata } from "next";
import { AdminPage } from "@/components/admin/layout";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminSettings } from "@/lib/data/admin";
import { SettingsForm } from "./SettingsForm";

export const metadata: Metadata = { title: "Настройки" };

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getAdminSettings();
  return (
    <AdminPage title="Настройки">
      <SettingsForm key={settings.updated_at} settings={settings} />
    </AdminPage>
  );
}
