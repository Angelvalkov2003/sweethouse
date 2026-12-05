import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabasePublicConfigured, supabasePublicKey, supabaseUrl } from "@/lib/env";

let client: SupabaseClient | null = null;

/**
 * Read-only client with the publishable (or anon) key. Everything it can see is limited by RLS.
 * Returns null when Supabase is not configured, so pages can show friendly fallbacks.
 */
export function getPublicSupabase(): SupabaseClient | null {
  if (!isSupabasePublicConfigured) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabasePublicKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
