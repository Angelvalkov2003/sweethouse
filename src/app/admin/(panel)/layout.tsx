import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { NotConfigured } from "@/components/admin/layout";
import { requireAdmin } from "@/lib/auth/session";
import { getNewOrdersCount } from "@/lib/data/admin";
import { isSupabaseConfigured } from "@/lib/server-env";
import { logout } from "../actions/auth";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const newCount = await getNewOrdersCount();
  return (
    <>
      <header className="bg-plum text-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/admin" className="font-display text-xl">
            Sweet House <span className="text-blush">· админ</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link href="/" target="_blank" className="inline-flex min-h-11 items-center px-2 text-small underline underline-offset-4">
              Сайтът
            </Link>
            <form action={logout}>
              <button type="submit" className="inline-flex min-h-11 items-center px-2 text-small underline underline-offset-4">
                Изход
              </button>
            </form>
          </div>
        </div>
      </header>
      <AdminNav newCount={newCount} />
      {!isSupabaseConfigured && (
        <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
          <NotConfigured />
        </div>
      )}
      <main id="main">{children}</main>
    </>
  );
}
