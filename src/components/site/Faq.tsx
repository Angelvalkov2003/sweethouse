/** Native <details> accordion – keyboard and screen-reader friendly without JavaScript. */
export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="border-t border-rose">
      {items.map((f) => (
        <li key={f.question} className="border-b border-rose">
          <details className="group">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-[1.375rem] leading-snug text-wine [&::-webkit-details-marker]:hidden">
              {f.question}
              <svg viewBox="0 0 16 16" className="size-4 shrink-0 transition-transform group-open:rotate-45" aria-hidden="true">
                <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </summary>
            <p className="max-w-[62ch] pb-6">{f.answer}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
