import "server-only";
import { isSupabasePublicConfigured, supabaseUrl } from "./env";

export const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
export const isSupabaseAdminConfigured = Boolean(supabaseUrl && serviceRoleKey);
export const isSupabaseConfigured = isSupabasePublicConfigured && isSupabaseAdminConfigured;

export const resendApiKey = process.env.RESEND_API_KEY || "";
export const resendFrom = process.env.RESEND_FROM_EMAIL || "Sweet House <onboarding@resend.dev>";
export const contactEmail = process.env.CONTACT_EMAIL || "";

export const adminPassword = process.env.ADMIN_PASSWORD || "";
export const adminSessionSecret = process.env.ADMIN_SESSION_SECRET || "";

export const isCloudinaryConfigured = Boolean(process.env.CLOUDINARY_URL);
