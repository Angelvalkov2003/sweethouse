import { cache } from "react";
import { DEFAULT_CATEGORIES, DEFAULT_FAQS, DEFAULT_GALLERY, DEFAULT_SETTINGS } from "@/config/site";
import { getPublicSupabase } from "@/lib/supabase/public";
import type { Category, CategoryWithProducts, EventItem, Faq, GalleryImage, Product, SiteSettings } from "@/types/database";

/** Revalidate public pages at least hourly; admin changes revalidate immediately. */
export const PUBLIC_REVALIDATE = 3600;

function logError(scope: string, error: unknown) {
  console.error(`[data:${scope}]`, error instanceof Error ? error.message : error);
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const db = getPublicSupabase();
  if (!db) return DEFAULT_SETTINGS;
  const { data, error } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) logError("settings", error);
  if (!data) return DEFAULT_SETTINGS;
  const merged = { ...DEFAULT_SETTINGS } as SiteSettings;
  for (const [key, value] of Object.entries(data)) {
    if (value !== null && value !== undefined) (merged as unknown as Record<string, unknown>)[key] = value;
  }
  // Nullable fields are allowed to be cleared from the admin.
  merged.maps_url = data.maps_url ?? null;
  merged.promo_text = data.promo_text ?? null;
  merged.promo_sticker = data.promo_sticker ?? null;
  merged.instagram_url = data.instagram_url ?? null;
  merged.facebook_url = data.facebook_url ?? null;
  merged.parking_note = data.parking_note ?? null;
  if (!Array.isArray(merged.opening_hours) || merged.opening_hours.length === 0) {
    merged.opening_hours = DEFAULT_SETTINGS.opening_hours;
  }
  return merged;
});

/** Menu: visible categories with their visible products. Null when the DB is not configured. */
export const getMenu = cache(async (): Promise<CategoryWithProducts[] | null> => {
  const db = getPublicSupabase();
  if (!db) return null;
  const [cats, prods] = await Promise.all([
    db.from("categories").select("*").eq("is_visible", true).order("sort_order").order("name"),
    db.from("products").select("*").eq("is_visible", true).order("sort_order").order("name"),
  ]);
  if (cats.error || prods.error) {
    logError("menu", cats.error ?? prods.error);
    return null;
  }
  const products = (prods.data ?? []) as Product[];
  return ((cats.data ?? []) as Category[]).map((c) => ({
    ...c,
    products: products.filter((p) => p.category_id === c.id),
  }));
});

export type HomeCategory = { name: string; slug: string; image_url: string | null };

export const getHomeCategories = cache(async (): Promise<HomeCategory[]> => {
  const menu = await getMenu();
  if (!menu || menu.length === 0) return [...DEFAULT_CATEGORIES];
  return menu.map((c) => ({ name: c.name, slug: c.slug, image_url: c.image_url }));
});

export type GalleryPhoto = { src: string; alt: string; width?: number; height?: number };

export const getGallery = cache(async (): Promise<GalleryPhoto[]> => {
  const db = getPublicSupabase();
  const fallback = DEFAULT_GALLERY.map((p) => ({ ...p }));
  if (!db) return fallback;
  const { data, error } = await db.from("gallery_images").select("*").eq("is_visible", true).order("sort_order");
  if (error) {
    logError("gallery", error);
    return fallback;
  }
  const rows = (data ?? []) as GalleryImage[];
  return rows.length ? rows.map((r) => ({ src: r.url, alt: r.alt })) : fallback;
});

export const getFaqs = cache(async (): Promise<{ question: string; answer: string }[]> => {
  const db = getPublicSupabase();
  const fallback = DEFAULT_FAQS.map((f) => ({ ...f }));
  if (!db) return fallback;
  const { data, error } = await db.from("faqs").select("*").eq("is_visible", true).order("sort_order");
  if (error) {
    logError("faqs", error);
    return fallback;
  }
  const rows = (data ?? []) as Faq[];
  return rows.length ? rows.map((r) => ({ question: r.question, answer: r.answer })) : [];
});

export const getUpcomingEvents = cache(async (): Promise<EventItem[]> => {
  const db = getPublicSupabase();
  if (!db) return [];
  const since = new Date(Date.now() - 6 * 3600 * 1000).toISOString();
  const { data, error } = await db
    .from("events")
    .select("*")
    .eq("is_visible", true)
    .gte("starts_at", since)
    .order("starts_at")
    .limit(12);
  if (error) {
    logError("events", error);
    return [];
  }
  return (data ?? []) as EventItem[];
});
