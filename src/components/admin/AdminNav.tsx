"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const LINKS = [
  { href: "/admin", label: "Табло" },
  { href: "/admin/orders", label: "Заявки" },
  { href: "/admin/menu", label: "Меню" },
  { href: "/admin/highlights", label: "Акценти" },
  { href: "/admin/cakes", label: "Торти" },
  { href: "/admin/events", label: "Събития" },
  { href: "/admin/gallery", label: "Галерия" },
  { href: "/admin/faqs", label: "Въпроси" },
  { href: "/admin/settings", label: "Настройки" },
];

export function AdminNav({ newCount }: { newCount: number }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <nav aria-label="Админ навигация" className="border-b border-rose/60 bg-petal">
      <ul className="mx-auto flex max-w-4xl gap-1 overflow-x-auto px-2 [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden">
        {LINKS.map((l) => (
          <li key={l.href} className="shrink-0">
            <Link
              href={l.href}
              aria-current={active(l.href) ? "page" : undefined}
              className="relative inline-flex min-h-12 items-center gap-2 whitespace-nowrap px-3 font-medium text-plum aria-[current=page]:text-wine after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-rose after:opacity-0 aria-[current=page]:after:opacity-100"
            >
              {l.label}
              {l.href === "/admin/orders" && newCount > 0 && (
                <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-wine px-1.5 text-sm text-white tabular-nums">
                  <span className="sr-only">нови: </span>
                  {newCount}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Refreshes server data every 60 s (orders list, dashboard). */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, seconds * 1000);
    return () => window.clearInterval(t);
  }, [router, seconds]);
  return null;
}
