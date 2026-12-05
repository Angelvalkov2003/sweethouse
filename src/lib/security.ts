import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { adminSessionSecret } from "./server-env";

/** Client IP from the proxy headers (Vercel sets x-forwarded-for / x-real-ip). */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return h.get("x-real-ip") ?? "unknown";
}

/** One-way hash of the IP: enough for rate limiting, no raw IPs stored (GDPR). */
export function hashIp(ip: string): string {
  return createHash("sha256")
    .update(`${adminSessionSecret || "sweethouse"}:${ip}`)
    .digest("hex")
    .slice(0, 32);
}

export async function currentIpHash(): Promise<string> {
  return hashIp(await getClientIp());
}

export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb) && a.length === b.length;
}

/** Simple in-memory sliding window, used when the database is not configured. */
const buckets = new Map<string, number[]>();

export function memoryRateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; count: number } {
  const now = Date.now();
  const list = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  const allowed = list.length < limit;
  if (allowed) list.push(now);
  buckets.set(key, list);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.some((t) => now - t < windowMs)) buckets.delete(k);
  }
  return { allowed, count: list.length };
}

export function memoryCount(key: string, windowMs: number): number {
  const now = Date.now();
  return (buckets.get(key) ?? []).filter((t) => now - t < windowMs).length;
}

export function memoryRecord(key: string) {
  const list = buckets.get(key) ?? [];
  list.push(Date.now());
  buckets.set(key, list);
}

export function memoryReset(key: string) {
  buckets.delete(key);
}
