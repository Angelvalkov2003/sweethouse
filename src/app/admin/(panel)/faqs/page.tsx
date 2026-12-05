import type { Metadata } from "next";
import { AdminPage, EmptyState } from "@/components/admin/layout";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminFaqs } from "@/lib/data/admin";
import { FaqManager } from "./FaqManager";

export const metadata: Metadata = { title: "Въпроси" };

export default async function AdminFaqsPage() {
  await requireAdmin();
  const faqs = await getAdminFaqs();
  return (
    <AdminPage title="Въпроси">
      {faqs === null ? <EmptyState title="Въпросите се управляват след настройка на Supabase." /> : <FaqManager faqs={faqs} />}
    </AdminPage>
  );
}
