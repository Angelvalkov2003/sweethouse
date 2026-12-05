"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartCount } from "@/lib/cart";
import { phoneToTel } from "@/lib/format";

/** Fixed bottom bar on phones: call + order. */
export function MobileBar({ phone }: { phone: string }) {
  const count = useCartCount();
  const pathname = usePathname();
  if (pathname.startsWith("/poruchka")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rose/60 bg-petal px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:hidden">
      <div className="grid grid-cols-2 gap-3">
        <a
          href={`tel:${phoneToTel(phone)}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-ui border border-wine font-semibold text-wine"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path
              d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          Обади се
        </a>
        <Link
          href="/poruchka"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-ui bg-wine font-semibold text-white"
        >
          Поръчай
          {count > 0 && (
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-sm text-wine tabular-nums">
              <span className="sr-only">, продукти в поръчката: </span>
              {count}
            </span>
          )}
        </Link>
      </div>
    </div>
  );
}
