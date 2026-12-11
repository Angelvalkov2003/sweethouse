import type { ReactNode } from "react";

/** Single-line fields: no box, just a fine rose rule that turns wine on focus. */
export const control =
  "field-line block w-full min-h-12 border-0 border-b border-rose/70 bg-transparent px-1 py-2.5 text-base text-plum placeholder:text-plum/45 transition-[border-color,box-shadow] duration-200 hover:border-wine/60 focus:border-wine focus:shadow-[0_1px_0_0_var(--color-wine)] focus-visible:outline-none aria-[invalid=true]:border-wine aria-[invalid=true]:shadow-[0_1px_0_0_var(--color-wine)] disabled:cursor-not-allowed disabled:opacity-50";

type FieldShellProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  className?: string;
  id: string;
  children: ReactNode;
  counter?: ReactNode;
};

export function FieldShell({ label, hint, error, optional, className = "", id, children, counter }: FieldShellProps) {
  return (
    <div className={className}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <label id={`${id}-label`} htmlFor={id} className="text-[0.95rem] font-medium tracking-[0.01em] text-wine">
          {label}
          {optional && <span className="font-normal text-plum/65"> (по желание)</span>}
        </label>
        {counter}
      </div>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-small text-plum/80">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-small font-medium text-wine">
          {error}
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, hint?: ReactNode, error?: string) {
  return [error ? `${id}-error` : hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
}
