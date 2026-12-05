"use client";

/**
 * Dismissible promo strip. The dismissed state is applied before paint by the inline
 * script in the root layout (data-promo-dismissed on <html>), so there is no flash.
 */
export function PromoBar({ text, storageKey }: { text: string; storageKey: string }) {
  return (
    <div className="promo-bar bg-blush text-plum" role="region" aria-label="Промоция">
      <div className="mx-auto flex max-w-site items-center justify-between gap-4 px-5 py-2 sm:px-8">
        <p className="text-small font-medium">
          <span className="font-display text-base text-wine">Днес: </span>
          {text}
        </p>
        <button
          type="button"
          className="-mr-2 inline-flex size-11 shrink-0 items-center justify-center rounded-ui text-wine"
          onClick={() => {
            try {
              localStorage.setItem("sweethouse-promo-dismissed", storageKey);
            } catch {}
            document.documentElement.dataset.promoDismissed = "1";
          }}
        >
          <span className="sr-only">Затвори промоцията</span>
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
