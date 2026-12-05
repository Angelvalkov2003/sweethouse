"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Value computed only in the browser (e.g. "today" in Sofia); `fallback` during SSR/hydration. */
export function useClientValue<T>(compute: () => T, fallback: T): T {
  return useSyncExternalStore(noop, compute, () => fallback);
}
