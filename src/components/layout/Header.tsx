"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Bow } from "@/components/brand/Bow";
import { Logo, LogoLink } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { navLinks } from "@/config/site";
import { useCartCount } from "@/lib/cart";
import { phoneToTel } from "@/lib/format";
import { SocialLinks, type SocialUrls } from "./SocialLinks";

export function Header({
  phone,
  address,
  menuEnabled,
  socials,
}: {
  phone: string;
  address: string;
  menuEnabled: boolean;
  socials: SocialUrls;
}) {
  const pathname = usePathname();
  const links = navLinks(menuEnabled);
  const count = useCartCount();
  const [open, setOpen] = useState(false);
  const [hash, setHash] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the panel on path navigation (other pages).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Keep hash in sync for „Контакти“ (/#visit) active state; soft nav may skip hashchange.
  useEffect(() => {
    const sync = () => setHash(window.location.hash);
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [pathname]);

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
    // Focus the first link once the drawer has started sliding in.
    const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLAnchorElement>("nav a")?.focus({ preventScroll: true }), 120);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  /** Close drawer + sync hash after same-page jumps (Начало ↔ Контакти). */
  function onNavClick(href: string) {
    setOpen(false);
    // Optimistic: path stays "/" so we mark before the browser finishes the jump.
    if (href === "/#visit") setHash("#visit");
    else if (href === "/") setHash("");
    window.setTimeout(() => setHash(window.location.hash), 50);
  }

  const isActive = (href: string) => {
    const [pathPart, fragment] = href.split("#");
    const path = pathPart || "/";

    if (fragment === "visit") {
      return (pathname === "/" && hash === "#visit") || pathname === "/kontakti";
    }
    if (path === "/") {
      return pathname === "/" && hash !== "#visit";
    }
    return pathname === path || pathname.startsWith(`${path}/`);
  };

  const mobileLinks = [{ href: "/", label: "Начало" }, ...links, { href: "/poruchka", label: "Моята поръчка" }];

  return (
    <header className="sticky top-0 z-40 border-b border-rose/25 bg-white">
      <div className="mx-auto flex h-[4.5rem] max-w-site items-center justify-between gap-6 px-5 sm:px-8 md:h-20">
        <LogoLink
          onClick={() => {
            setHash("");
            window.setTimeout(() => setHash(window.location.hash), 50);
          }}
        />

        <nav aria-label="Основна навигация" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={() => {
                    if (l.href === "/#visit") setHash("#visit");
                    else if (!l.href.includes("#")) setHash("");
                    window.setTimeout(() => setHash(window.location.hash), 50);
                  }}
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
              <path d="M4 8h16M7 16h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            {count > 0 && !open && (
              <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2.5 rounded-full bg-rose sm:hidden" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer: slides in from the right over a blurred, softly tinted page. */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-50 bg-plum/20 backdrop-blur-[6px] transition-opacity duration-500 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Меню"
        inert={!open}
        className={`fixed inset-y-0 right-0 z-50 flex w-[min(23rem,88vw)] flex-col overflow-y-auto border-l border-rose/30 bg-white transition-[translate,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${open ? "visible translate-x-0" : "invisible translate-x-full"}`}
      >
        <div className="flex h-[4.5rem] shrink-0 items-center justify-between border-b border-rose/25 px-6">
          <Logo className="w-[7.5rem]" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              toggleRef.current?.focus();
            }}
            className="-mr-3 inline-flex size-12 items-center justify-center text-wine"
          >
            <span className="sr-only">Затвори менюто</span>
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav aria-label="Мобилна навигация" className="flex-1 px-6 pt-6">
          <ul>
            {mobileLinks.map((l, i) => (
              <li
                key={l.href}
                style={{ transitionDelay: open ? `${180 + i * 55}ms` : "0ms" }}
                className={`border-b border-rose/20 transition-[opacity,translate] duration-500 ease-out ${open ? "translate-x-0 opacity-100" : "translate-x-6 opacity-0"}`}
              >
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={() => onNavClick(l.href)}
                  className="flex min-h-[3.75rem] items-center justify-between font-display text-[1.6rem] text-wine aria-[current=page]:text-rose"
                >
                  {l.label}
                  {l.href === "/poruchka" && count > 0 && (
                    <span className="font-sans text-base text-plum tabular-nums">{count} бр.</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="shrink-0 px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-10">
          <Bow align="left" />
          <p className="mt-5 text-small leading-relaxed text-plum/80">{address}</p>
          <a href={`tel:${phoneToTel(phone)}`} className="link mt-1 inline-block text-lg">
            {phone}
          </a>
          <SocialLinks urls={socials} className="mt-5" />
          <Link
            href="/torti-po-poruchka#zayavka"
            className={buttonClass("primary", "mt-6 w-full")}
            onClick={() => onNavClick("/torti-po-poruchka#zayavka")}
          >
            Поръчай торта
          </Link>
        </div>
      </div>
    </header>
  );
}
