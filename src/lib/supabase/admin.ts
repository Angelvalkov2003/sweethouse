import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "@/lib/env";
import { isSupabaseAdminConfigured, serviceRoleKey } from "@/lib/server-env";

let client: SupabaseClient | null = null;

/** Service-role client. Server only – bypasses RLS. Returns null when not configured. */
export function getAdminSupabase(): SupabaseClient | null {
  if (!isSupabaseAdminConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
