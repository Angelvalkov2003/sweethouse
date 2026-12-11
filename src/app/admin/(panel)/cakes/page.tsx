import type { Metadata } from "next";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminCakeFlavors, getAdminCakeOccasions, getAdminSettings } from "@/lib/data/admin";
import { CakesPageForm } from "./CakesPageForm";
import { FlavorsManager, OccasionsManager } from "./CakesManagers";

export const metadata: Metadata = { title: "Торти" };

export default async function AdminCakesPage() {
  await requireAdmin();
  const [settings, occasions, flavors] = await Promise.all([getAdminSettings(), getAdminCakeOccasions(), getAdminCakeFlavors()]);
  return (
    <AdminPage title="Торти по поръчка">
      {occasions === null || flavors === null ? (
        <EmptyState title="Страницата за торти се управлява след настройка на Supabase." />
      ) : (
        <div className="space-y-12">
          <p className="text-small">
            Всичко от страница{" "}
            <a href="/torti-po-poruchka" target="_blank" rel="noopener noreferrer" className="font-semibold text-wine underline underline-offset-4">
              „Торти по поръчка“
            </a>
            : въведението, поводите и вкусовете. Въпросите са в раздел „Въпроси“.
          </p>
          <CakesPageForm settings={settings} />
          <FlavorsManager flavors={flavors} />
          <OccasionsManager occasions={occasions} />
        </div>
      )}
    </AdminPage>
  );
}
