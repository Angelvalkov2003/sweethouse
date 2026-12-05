"use client";

import { useEffect, useRef, useState } from "react";

/** Sticky horizontal category nav; highlights the category currently in view. */
export function CategoryNav({ categories }: { categories: { slug: string; name: string }[] }) {
  const [active, setActive] = useState(categories[0]?.slug ?? "");
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const sections = categories
      .map((c) => document.getElementById(c.slug))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -60% 0px", threshold: 0 },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [categories]);

  // Keep the active link visible in the horizontal scroller.
  useEffect(() => {
    const link = listRef.current?.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(active)}"]`);
    if (link && listRef.current) {
      const list = listRef.current;
      const left = link.offsetLeft - list.clientWidth / 2 + link.clientWidth / 2;
      list.scrollTo({ left, behavior: "smooth" });
    }
  }, [active]);

  return (
    <nav
      aria-label="Категории в менюто"
      className="sticky top-[4.5rem] z-20 border-y border-rose/30 bg-white md:top-20"
    >
      <ul
        ref={listRef}
        className="mx-auto flex max-w-site gap-1 overflow-x-auto px-3 lg:justify-center [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((c) => (
          <li key={c.slug} className="shrink-0">
            <a
              href={`#${c.slug}`}
              aria-current={active === c.slug ? "true" : undefined}
              onClick={() => setActive(c.slug)}
              className="relative inline-flex min-h-12 items-center whitespace-nowrap px-3 font-medium text-plum transition-colors hover:text-wine aria-[current=true]:text-wine after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-wine after:opacity-0 aria-[current=true]:after:opacity-100"
            >
              {c.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
