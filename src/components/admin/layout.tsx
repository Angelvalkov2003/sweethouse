import Link from "next/link";
import type { ReactNode } from "react";

export function AdminPage({
  title,
  actions,
  children,
  back,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-6 sm:px-6 md:pt-10">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex min-h-11 items-center text-small font-medium text-wine underline underline-offset-4">
          {back.label}
        </Link>
      )}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[2rem] leading-tight">{title}</h1>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border border-dashed border-rose bg-white/60 px-6 py-10 text-center">
      <p className="font-display text-xl text-wine">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-small">{children}</div>}
    </div>
  );
}

export function NotConfigured() {
  return (
    <div role="alert" className="border-l-4 border-wine bg-white px-5 py-4">
      <p className="font-semibold text-wine">Supabase не е настроен</p>
      <p className="mt-1 text-small">
        Попълни ключовете в <code>.env.local</code> (и във Vercel) и пусни <code>supabase/database.sql</code> в Supabase →
        SQL Editor. Дотогава сайтът показва данните по подразбиране, а заявките идват само по имейл.
      </p>
    </div>
  );
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  const style: Record<string, string> = {
    new: "bg-wine text-white",
    confirmed: "bg-blush text-plum",
    in_progress: "bg-blush text-plum",
    ready: "border border-wine text-wine",
    completed: "border border-plum/40 text-plum/80",
    cancelled: "border border-plum/30 text-plum/70 line-through",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-semibold ${style[status] ?? ""}`}>{label}</span>
  );
}
