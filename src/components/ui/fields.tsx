import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";

/** Single-line fields: no box, just a fine rose rule that turns wine on focus. */
const control =
  "field-line block w-full min-h-12 border-0 border-b border-rose/70 bg-transparent px-1 py-2.5 text-base text-plum placeholder:text-plum/45 transition-[border-color,box-shadow] duration-200 hover:border-wine/60 focus:border-wine focus:shadow-[0_1px_0_0_var(--color-wine)] focus-visible:outline-none aria-[invalid=true]:border-wine aria-[invalid=true]:shadow-[0_1px_0_0_var(--color-wine)] disabled:cursor-not-allowed disabled:opacity-50";

/** Multi-line fields: a hairline frame on the page colour (no white box). */
const area =
  "block w-full min-h-28 border border-rose/60 bg-transparent px-4 py-3 text-base text-plum placeholder:text-plum/45 transition-[border-color,box-shadow] duration-200 hover:border-wine/60 focus:border-wine focus:shadow-[0_0_0_1px_var(--color-wine)] focus-visible:outline-none aria-[invalid=true]:border-wine aria-[invalid=true]:shadow-[0_0_0_1px_var(--color-wine)]";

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
        <label htmlFor={id} className="text-[0.95rem] font-medium tracking-[0.01em] text-wine">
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

function describedBy(id: string, hint?: ReactNode, error?: string) {
  return [error ? `${id}-error` : hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
}

type InputProps = Omit<ComponentProps<"input">, "id"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  wrapperClassName?: string;
  counter?: ReactNode;
  id?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, optional, wrapperClassName, counter, id: idProp, className = "", ...props },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={wrapperClassName} counter={counter}>
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${control} ${className}`}
        {...props}
      />
    </FieldShell>
  );
});

type TextareaProps = Omit<ComponentProps<"textarea">, "id"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  wrapperClassName?: string;
  counter?: ReactNode;
  id?: string;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, optional, wrapperClassName, counter, id: idProp, className = "", rows = 4, ...props },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={wrapperClassName} counter={counter}>
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={`${area} resize-y ${className}`}
        {...props}
      />
    </FieldShell>
  );
});

type SelectProps = Omit<ComponentProps<"select">, "id"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  wrapperClassName?: string;
  id?: string;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, optional, wrapperClassName, id: idProp, className = "", children, ...props },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={wrapperClassName}>
      <div className="relative">
        <select
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={`${control} cursor-pointer appearance-none pr-9 ${className}`}
          {...props}
        >
          {children}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className="pointer-events-none absolute right-1.5 top-1/2 size-3.5 -translate-y-1/2 text-wine"
        >
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </div>
    </FieldShell>
  );
});

type CheckboxProps = Omit<ComponentProps<"input">, "type" | "id"> & {
  label: ReactNode;
  error?: string;
  id?: string;
  wrapperClassName?: string;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, id: idProp, wrapperClassName = "", ...props },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <div className={wrapperClassName}>
      <div className="flex items-start gap-3">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="check mt-0.5 shrink-0"
          {...props}
        />
        <label htmlFor={id} className="cursor-pointer text-small">
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 pl-8 text-small font-medium text-wine">
          {error}
        </p>
      )}
    </div>
  );
});

/** Hidden honeypot field for bots. Real visitors never see or fill it. */
export function Honeypot(props: ComponentProps<"input">) {
  return (
    <div aria-hidden="true" className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
      <label>
        Уебсайт
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
}

export function FormAlert({ tone = "error", children }: { tone?: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: "border-wine text-wine bg-blush/25",
    success: "border-wine text-plum bg-blush/25",
    info: "border-rose text-plum bg-blush/25",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`border-l-4 px-4 py-3 ${styles}`}>
      {children}
    </div>
  );
}
