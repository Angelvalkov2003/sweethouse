"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogoLink } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { NAV_LINKS } from "@/config/site";
import { useCartCount } from "@/lib/cart";
import { phoneToTel } from "@/lib/format";

export function Header({ phone }: { phone: string }) {
  const pathname = usePathname();
  const count = useCartCount();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the panel on navigation.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-rose/30 bg-petal">
      <div className="mx-auto flex h-[4.5rem] max-w-site items-center justify-between gap-6 px-5 sm:px-8 md:h-20">
        <LogoLink />

        <nav aria-label="Основна навигация" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className="relative py-2 text-[0.95rem] font-medium tracking-[0.02em] text-plum transition-colors hover:text-wine aria-[current=page]:text-wine after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-wine after:opacity-0 aria-[current=page]:after:opacity-100"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/poruchka" className={buttonClass("primary", "min-h-11 px-5 max-sm:hidden")}>
            Поръчай
            {count > 0 && (
              <span className="ml-1 inline-flex min-w-6 items-center justify-center rounded-full bg-white px-1.5 py-0.5 text-sm text-wine tabular-nums">
                <span className="sr-only">, продукти в поръчката: </span>
                {count}
              </span>
            )}
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="relative inline-flex size-12 items-center justify-center rounded-ui text-wine lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Затвори менюто" : "Отвори менюто"}</span>
            <svg viewBox="0 0 24 24" className="size-7" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
            {count > 0 && !open && (
              <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-rose sm:hidden" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile panel */}
      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-[4.5rem] z-40 overflow-y-auto border-t border-rose/60 bg-petal motion-safe:animate-[rise_200ms_ease-out_both] md:top-20 lg:hidden"
      >
        <nav aria-label="Мобилна навигация" className="mx-auto max-w-site px-5 pb-32 pt-6 sm:px-8">
          <ul>
            {[{ href: "/", label: "Начало" }, ...NAV_LINKS, { href: "/poruchka", label: "Моята поръчка" }].map((l) => (
              <li key={l.href} className="border-b border-rose/50">
                <Link
                  href={l.href}
                  aria-current={pathname === l.href ? "page" : undefined}
                  className="flex min-h-14 items-center justify-between font-display text-[1.75rem] text-wine"
                >
                  {l.label}
                  {l.href === "/poruchka" && count > 0 && (
                    <span className="font-sans text-base text-plum tabular-nums">{count} бр.</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
          <a href={`tel:${phoneToTel(phone)}`} className="link mt-8 inline-block text-lg">
            {phone}
          </a>
        </nav>
      </div>
    </header>
  );
}
