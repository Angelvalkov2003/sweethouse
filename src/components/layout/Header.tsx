"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Bow } from "@/components/brand/Bow";
import { Logo, LogoLink } from "@/components/brand/Logo";
import { buttonClass } from "@/components/ui/Button";
import { navLinks } from "@/config/site";
import { useCartCount } from "@/lib/cart";
import { phoneToTel } from "@/lib/format";
import { SocialLinks, type SocialUrls } from "./SocialLinks";

const VISIT_HREF = "/#visit";

function scrollToTop() {
  window.history.replaceState(null, "", "/");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function scrollToVisit() {
  const el = document.getElementById("visit");
  window.history.replaceState(null, "", VISIT_HREF);
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
}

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
  /** True while the home „Посети ни“ block is in the active scroll band (or /kontakti). */
  const [atVisit, setAtVisit] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Scroll-spy: mark Контакти when #visit is near the top of the viewport on the home page.
  useEffect(() => {
    if (pathname === "/kontakti") {
      setAtVisit(true);
      return;
    }
    if (pathname !== "/") {
      setAtVisit(false);
      return;
    }

    const el = document.getElementById("visit");
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => setAtVisit(entry.isIntersecting),
      {
        // Band just under the sticky header: when „Посети ни“ enters it, Contakti is active.
        rootMargin: "-18% 0px -62% 0px",
        threshold: 0,
      },
    );
    io.observe(el);

    // Arrive via /#visit from another page (or refresh).
    if (window.location.hash === "#visit") {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        setAtVisit(true);
      });
    }

    return () => io.disconnect();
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
    const t = window.setTimeout(() => panelRef.current?.querySelector<HTMLAnchorElement>("nav a")?.focus({ preventScroll: true }), 120);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  function goHome(e: MouseEvent<HTMLAnchorElement>) {
    setOpen(false);
    setAtVisit(false);
    if (pathname === "/") {
      e.preventDefault();
      scrollToTop();
    }
  }

  function goVisit(e: MouseEvent<HTMLAnchorElement>) {
    setOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      scrollToVisit();
      setAtVisit(true);
    }
  }

  function closeMenu() {
    setOpen(false);
  }

  const isActive = (href: string) => {
    if (href === VISIT_HREF) return atVisit || pathname === "/kontakti";
    if (href === "/") return pathname === "/" && !atVisit;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const mobileLinks = [{ href: "/", label: "Начало" }, ...links, { href: "/poruchka", label: "Моята поръчка" }];

  return (
    <header className="sticky top-0 z-40 border-b border-rose/25 bg-white">
      <div className="mx-auto flex h-[4.5rem] max-w-site items-center justify-between gap-6 px-5 sm:px-8 md:h-20">
        <LogoLink onClick={goHome} />

        <nav aria-label="Основна навигация" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  onClick={l.href === VISIT_HREF ? goVisit : undefined}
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
                  onClick={
                    l.href === "/"
                      ? goHome
                      : l.href === VISIT_HREF
                        ? goVisit
                        : closeMenu
                  }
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
          <Link href="/torti-po-poruchka#zayavka" className={buttonClass("primary", "mt-6 w-full")} onClick={closeMenu}>
            Поръчай торта
          </Link>
        </div>
      </div>
    </header>
  );
}
