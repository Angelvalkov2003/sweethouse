"use client";

import { useId, useState } from "react";

/** Accordion: the answer slides down (grid rows 0fr → 1fr), the plus turns into a cross. */
export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  const baseId = useId();
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  if (items.length === 0) return null;

  function toggle(i: number) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <ul className="border-t border-rose">
      {items.map((f, i) => {
        const isOpen = open.has(i);
        const panelId = `${baseId}-a${i}`;
        const buttonId = `${baseId}-q${i}`;
        return (
          <li key={f.question} className={`faq-item border-b border-rose ${isOpen ? "faq-item--open" : ""}`}>
            <div>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(i)}
                className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-6 py-4 text-left font-display text-[1.375rem] leading-snug text-wine"
              >
                {f.question}
                <svg viewBox="0 0 16 16" className="faq-item__icon size-4 shrink-0" aria-hidden="true">
                  <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div id={panelId} role="region" aria-labelledby={buttonId} className="faq-item__panel" inert={!isOpen}>
              <div className="faq-item__inner">
                <p className="faq-item__answer max-w-[62ch] pb-6">{f.answer}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
