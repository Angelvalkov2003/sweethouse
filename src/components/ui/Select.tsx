"use client";

import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { control, describedBy, FieldShell } from "./field-base";

type Option = { value: string; label: ReactNode; text: string; disabled: boolean };

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf((node.props as { children?: ReactNode }).children);
  return "";
}

/** The <option> elements among the children (also inside fragments and optgroups). */
function collectOptions(children: ReactNode, out: Option[] = []): Option[] {
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const props = child.props as { value?: string | number; children?: ReactNode; disabled?: boolean };
    if (child.type === "option") {
      const text = textOf(props.children);
      out.push({ value: props.value === undefined ? text : String(props.value), label: props.children, text, disabled: Boolean(props.disabled) });
    } else if (props.children) {
      collectOptions(props.children, out);
    }
  });
  return out;
}

/** Next enabled option from `from` in direction `dir`; stays put at the ends. */
function step(options: Option[], from: number, dir: 1 | -1): number {
  for (let i = from + dir; i >= 0 && i < options.length; i += dir) if (!options[i].disabled) return i;
  return from;
}

type SelectMenuProps = Omit<ComponentProps<"select">, "id" | "className" | "multiple" | "size"> & {
  id?: string;
  invalid?: boolean;
  describedBy?: string;
  /** Id of the visible label, used to name the option list. */
  labelId?: string;
  /** "line" matches the other form fields; "inline" is for compact pickers such as the quantity. */
  variant?: "line" | "inline";
  className?: string;
};

/**
 * Dropdown in the site's style. A hidden native <select> stays the source of truth, so forms
 * (FormData, react-hook-form, controlled `value`) work exactly as with a plain select.
 */
export const SelectMenu = forwardRef<HTMLSelectElement, SelectMenuProps>(function SelectMenu(
  { id: idProp, invalid, describedBy: describedById, labelId, variant = "line", className = "", children, value, defaultValue, disabled, "aria-label": ariaLabel, ...native },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  const listId = `${id}-list`;
  const options = collectOptions(children);
  const controlled = value !== undefined;
  const [own, setOwn] = useState<string | null>(defaultValue === undefined ? null : String(defaultValue));
  const current = controlled ? String(value) : own;
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === current));
  const selected = options[selectedIndex];

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const nativeRef = useRef<HTMLSelectElement | null>(null);
  const typed = useRef({ text: "", at: 0 });

  const setNativeRef = (el: HTMLSelectElement | null) => {
    nativeRef.current = el;
    if (typeof ref === "function") ref(el);
    else if (ref) ref.current = el;
  };

  // Uncontrolled: follow the native value (react-hook-form writes it directly, form reset restores it).
  useEffect(() => {
    const el = nativeRef.current;
    if (!el || controlled) return;
    const sync = () => setOwn(el.value);
    const frame = requestAnimationFrame(sync);
    const onReset = () => window.setTimeout(sync, 0);
    el.addEventListener("change", sync);
    el.form?.addEventListener("reset", onReset);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("change", sync);
      el.form?.removeEventListener("reset", onReset);
    };
  }, [controlled]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function openList(at = selectedIndex) {
    if (disabled || options.length === 0) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (rect) {
      const below = window.innerHeight - rect.bottom;
      setUp(below < 300 && rect.top > below);
    }
    setActive(options[at]?.disabled ? step(options, at, 1) : at);
    setOpen(true);
  }

  function choose(i: number) {
    const opt = options[i];
    const el = nativeRef.current;
    if (!opt || opt.disabled || !el) return;
    setOpen(false);
    if (!controlled) setOwn(opt.value);
    if (el.value !== opt.value) {
      el.value = opt.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  function typeahead(key: string) {
    const now = Date.now();
    const t = typed.current;
    t.text = now - t.at < 700 ? t.text + key.toLowerCase() : key.toLowerCase();
    t.at = now;
    const start = open ? active : selectedIndex;
    const from = t.text.length > 1 ? start : start + 1;
    for (let n = 0; n < options.length; n++) {
      const i = (from + n) % options.length;
      const o = options[i];
      if (!o.disabled && o.text.toLowerCase().startsWith(t.text)) {
        if (open) setActive(i);
        else choose(i);
        return;
      }
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const k = e.key;
    const typing = Date.now() - typed.current.at < 700 && typed.current.text !== "";
    if (k === " " && typing) {
      e.preventDefault();
      typeahead(k);
      return;
    }
    if (!open) {
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
        e.preventDefault();
        openList();
      } else if (k === "Home" || k === "End") {
        e.preventDefault();
        openList(k === "Home" ? step(options, -1, 1) : step(options, options.length, -1));
      } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        typeahead(k);
      }
      return;
    }
    switch (k) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => step(options, a, 1));
        return;
      case "ArrowUp":
        e.preventDefault();
        if (e.altKey) choose(active);
        else setActive((a) => step(options, a, -1));
        return;
      case "Home":
        e.preventDefault();
        setActive(step(options, -1, 1));
        return;
      case "End":
        e.preventDefault();
        setActive(step(options, options.length, -1));
        return;
      case "PageDown":
      case "PageUp": {
        e.preventDefault();
        const dir = k === "PageDown" ? 1 : -1;
        setActive((a) => {
          let i = a;
          for (let n = 0; n < 8; n++) i = step(options, i, dir);
          return i;
        });
        return;
      }
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        return;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        return;
      case "Tab":
        setOpen(false);
        return;
    }
    if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) typeahead(k);
  }

  const inline = variant === "inline";
  const placeholder = selected?.value === "";

  return (
    <div ref={wrapRef} className={inline ? "relative inline-flex" : "relative"}>
      <select
        ref={setNativeRef}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        {...native}
        onFocus={() => triggerRef.current?.focus()}
      >
        {children}
      </select>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedById}
        aria-label={ariaLabel}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        onBlur={() => {
          setOpen(false);
          nativeRef.current?.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
        }}
        className={
          inline
            ? `relative cursor-pointer text-left disabled:cursor-not-allowed disabled:opacity-50 ${className}`
            : `${control.replace("block ", "")} relative flex cursor-pointer items-center pr-9 text-left aria-expanded:border-wine aria-expanded:shadow-[0_1px_0_0_var(--color-wine)] ${className}`
        }
      >
        <span className={`block truncate ${placeholder ? "text-plum/45" : ""}`}>{selected?.label ?? "\u00a0"}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`pointer-events-none absolute top-1/2 size-3.5 -translate-y-1/2 text-wine transition-transform duration-200 motion-reduce:transition-none ${inline ? "right-1" : "right-1.5"} ${open ? "rotate-180" : ""}`}
        >
          <path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-labelledby={labelId}
          aria-label={labelId ? undefined : ariaLabel}
          tabIndex={-1}
          onMouseDown={(e) => e.preventDefault()}
          className={`absolute left-0 z-40 max-h-72 w-max min-w-full max-w-[min(22rem,calc(100vw-2.5rem))] overflow-y-auto overscroll-contain border border-rose/60 bg-white py-1.5 shadow-[0_18px_40px_-22px_rgb(74_32_42/0.45)] [scrollbar-color:var(--color-blush)_transparent] [scrollbar-width:thin] ${up ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
        >
          {options.map((o, i) => {
            const isSelected = o.value === selected?.value && o.value !== "";
            return (
              <li
                key={`${o.value}-${i}`}
                id={`${id}-opt-${i}`}
                data-index={i}
                role="option"
                aria-selected={isSelected}
                aria-disabled={o.disabled || undefined}
                onPointerMove={() => {
                  if (!o.disabled && active !== i) setActive(i);
                }}
                onClick={() => {
                  choose(i);
                  triggerRef.current?.focus();
                }}
                className={`flex min-h-11 select-none items-center justify-between gap-5 py-2 ${inline ? "px-3 tabular-nums" : "px-4"} ${i === active ? "bg-petal" : ""} ${isSelected ? "font-medium text-wine" : o.value === "" ? "text-plum/60" : "text-plum"} ${o.disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}
              >
                <span>{o.label}</span>
                <svg viewBox="0 0 16 16" aria-hidden="true" className={`size-3.5 shrink-0 text-wine ${isSelected ? "" : "invisible"}`}>
                  <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
});

type SelectProps = Omit<SelectMenuProps, "invalid" | "describedBy" | "labelId" | "variant"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  wrapperClassName?: string;
};

/** Labelled dropdown that matches the other form fields. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, optional, wrapperClassName, id: idProp, children, ...props },
  ref,
) {
  const auto = useId();
  const id = idProp ?? auto;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} className={wrapperClassName}>
      <SelectMenu ref={ref} id={id} invalid={Boolean(error)} describedBy={describedBy(id, hint, error)} labelId={`${id}-label`} {...props}>
        {children}
      </SelectMenu>
    </FieldShell>
  );
});
