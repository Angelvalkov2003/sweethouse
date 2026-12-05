"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonClass } from "@/components/ui/Button";

export type ActionState = { ok?: boolean; message?: string; errors?: Record<string, string>; at?: number };

/** "Запази" → "Запазено" after a successful save. */
export function SaveButton({ state, label = "Запази", className = "" }: { state?: ActionState; label?: string; className?: string }) {
  const { pending } = useFormStatus();
  const [dismissedAt, setDismissedAt] = useState<number | undefined>(undefined);
  const showSaved = Boolean(state?.ok && state.at && state.at !== dismissedAt);
  useEffect(() => {
    if (!state?.ok || !state.at) return;
    const at = state.at;
    const t = window.setTimeout(() => setDismissedAt(at), 2500);
    return () => window.clearTimeout(t);
  }, [state?.ok, state?.at]);
  return (
    <button type="submit" disabled={pending} className={buttonClass("primary", className)}>
      {pending ? "Запазване…" : showSaved ? "Запазено" : label}
    </button>
  );
}

export function FormMessage({ state }: { state?: ActionState }) {
  if (!state?.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-small font-medium ${state.ok ? "text-plum" : "text-wine"}`}>
      {state.message}
    </p>
  );
}

/** Accessible on/off switch backed by a checkbox (submits "on" when checked). */
export function Toggle({
  name,
  label,
  defaultChecked,
  hint,
  onChange,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  hint?: string;
  onChange?: (v: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span>
        <span className="font-medium">{label}</span>
        {hint && <span className="block text-small text-plum/80">{hint}</span>}
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          name={name}
          defaultChecked={defaultChecked}
          onChange={(e) => onChange?.(e.target.checked)}
          className="peer sr-only"
          role="switch"
        />
        <span className="h-7 w-12 rounded-full border border-plum/40 bg-white transition-colors peer-checked:border-wine peer-checked:bg-wine peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-wine" />
        <span className="absolute left-1 top-1 size-5 rounded-full bg-plum/50 transition-transform peer-checked:translate-x-5 peer-checked:bg-white" />
      </span>
    </label>
  );
}

/** Two-step delete: first click asks, second confirms. */
export function DeleteButton({
  action,
  label = "Изтрий",
  confirmText = "Сигурен ли си? Това не може да се върне.",
  hidden,
}: {
  action: (formData: FormData) => void | Promise<void>;
  label?: string;
  confirmText?: string;
  hidden?: Record<string, string>;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="min-h-11 px-2 text-small font-semibold text-wine underline underline-offset-4">
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-3" role="group" aria-label="Потвърди изтриването">
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <span className="text-small">{confirmText}</span>
      <DeleteConfirm label={label} />
      <button type="button" onClick={() => setAsking(false)} className="min-h-11 px-2 text-small underline underline-offset-4">
        Отказ
      </button>
    </form>
  );
}

function DeleteConfirm({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" autoFocus disabled={pending} className="inline-flex min-h-11 items-center rounded-ui bg-wine px-4 text-small font-semibold text-white">
      {pending ? "Изтриване…" : `Да, ${label.toLowerCase()}`}
    </button>
  );
}

export function AdminCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`border border-rose/70 bg-white p-5 md:p-6 ${className}`}>{children}</div>;
}
