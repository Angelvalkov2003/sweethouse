"use client";

import { useSyncExternalStore } from "react";
import { getOpenStatus, hoursSummary } from "@/lib/hours";
import type { OpeningHoursDay } from "@/types/database";

function subscribeMinute(cb: () => void) {
  const t = window.setInterval(cb, 30_000);
  return () => window.clearInterval(t);
}

/** "Отворено днес до 20:00" / "Затворено · …", computed in Europe/Sofia on the client. */
export function OpenStatus({
  hours,
  className = "",
  tone = "light",
}: {
  hours: OpeningHoursDay[];
  className?: string;
  tone?: "light" | "dark";
}) {
  const label = useSyncExternalStore(
    subscribeMinute,
    () => {
      const s = getOpenStatus(hours);
      return `${s.isOpen ? "1" : "0"}|${s.label}`;
    },
    () => null,
  );
  const summary = hoursSummary(hours)[0];
  const [open, text] = label ? label.split("|") : ["", `${summary.label} ${summary.value}`];
  const dot =
    open === "1"
      ? tone === "dark"
        ? "bg-blush"
        : "bg-rose"
      : tone === "dark"
        ? "border border-white/80"
        : "border border-plum";
  return (
    <p className={`inline-flex items-center gap-2 ${className}`} aria-live="polite">
      <span aria-hidden="true" className={`inline-block size-2.5 shrink-0 rounded-full ${label ? dot : "bg-transparent"}`} />
      <span>{text}</span>
    </p>
  );
}
