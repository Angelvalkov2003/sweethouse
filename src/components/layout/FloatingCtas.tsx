"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * After the first screen, “Поръчай торта” and “Поръчай десерт” sit in the bottom-right corner
 * on tablet and up. Phones keep the bottom bar (MobileBar) with the same two actions.
 */
export function FloatingCtas() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > Math.min(window.innerHeight * 0.55, 480));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith("/poruchka") || pathname.startsWith("/admin")) return null;

  return (
    <div
      aria-hidden={!show}
      className={`pointer-events-none fixed bottom-6 right-5 z-30 hidden flex-col items-stretch gap-2 sm:bottom-8 sm:right-8 sm:flex ${show ? "opacity-100" : "opacity-0"} transition-opacity duration-300`}
    >
      <Link
        href="/torti-po-poruchka#zayavka"
        tabIndex={show ? 0 : -1}
        className="pointer-events-auto inline-flex min-h-12 items-center justify-center border border-wine bg-wine px-5 text-[0.95rem] font-semibold text-white shadow-[0_16px_36px_-20px_rgb(74_32_42/0.55)] transition-colors hover:bg-plum"
      >
        Поръчай торта
      </Link>
      <Link
        href="/deserti"
        tabIndex={show ? 0 : -1}
        className="pointer-events-auto inline-flex min-h-12 items-center justify-center border border-wine bg-white px-5 text-[0.95rem] font-semibold text-wine shadow-[0_16px_36px_-20px_rgb(74_32_42/0.45)] transition-colors hover:bg-petal"
      >
        Поръчай десерт
      </Link>
    </div>
  );
}
