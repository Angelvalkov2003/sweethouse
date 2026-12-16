"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Fixed bottom bar on phones: cake order + desserts (same two actions as the floating corner on desktop). */
export function MobileBar() {
  const pathname = usePathname();
  if (pathname.startsWith("/poruchka") || pathname.startsWith("/admin")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rose/40 bg-white px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:hidden">
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/torti-po-poruchka#zayavka"
          className="inline-flex min-h-12 items-center justify-center rounded-ui bg-wine px-2 text-center text-[0.95rem] font-semibold text-white"
        >
          Поръчай торта
        </Link>
        <Link
          href="/deserti"
          className="inline-flex min-h-12 items-center justify-center rounded-ui border border-wine px-2 text-center text-[0.95rem] font-semibold text-wine"
        >
          Поръчай десерт
        </Link>
      </div>
    </div>
  );
}
