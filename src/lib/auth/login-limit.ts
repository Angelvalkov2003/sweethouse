import "server-only";
import { memoryCount, memoryRecord, memoryReset } from "@/lib/security";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const MAX_FAILED = 5;
export const WINDOW_MS = 15 * 60 * 1000;

/** True when this IP had 5+ failed logins in the last 15 minutes. */
export async function isLoginBlocked(ipHash: string): Promise<boolean> {
  const db = getAdminSupabase();
  const memory = memoryCount(`login:${ipHash}`, WINDOW_MS);
  if (memory >= MAX_FAILED) return true;
  if (!db) return false;
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  // Failures since the last success within the window.
  const { data: lastOk } = await db
    .from("admin_login_attempts")
    .select("attempted_at")
    .eq("ip_hash", ipHash)
    .eq("success", true)
    .gte("attempted_at", since)
    .order("attempted_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { count, error } = await db
    .from("admin_login_attempts")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .eq("success", false)
    .gte("attempted_at", lastOk?.attempted_at ?? since);
  if (error) {
    console.error("[login-limit]", error.message);
    return false;
  }
  return (count ?? 0) >= MAX_FAILED;
}

export async function recordLoginAttempt(ipHash: string, success: boolean) {
  if (success) memoryReset(`login:${ipHash}`);
  else memoryRecord(`login:${ipHash}`);
  const db = getAdminSupabase();
  if (!db) return;
  const { error } = await db.from("admin_login_attempts").insert({ ip_hash: ipHash, success });
  if (error) console.error("[login-limit] record failed", error.message);
  // Housekeeping: keep the table small.
  if (Math.random() < 0.05) {
    await db.from("admin_login_attempts").delete().lt("attempted_at", new Date(Date.now() - 30 * 86400000).toISOString());
  }
}
