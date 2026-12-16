import { cache } from "react";
import {
  DEFAULT_CAKE_OCCASIONS,
  DEFAULT_FAQS,
  DEFAULT_GALLERY,
  DEFAULT_HIGHLIGHTS,
  DEFAULT_SETTINGS,
} from "@/config/site";
import { sofiaNow } from "@/lib/hours";
import { getPublicSupabase } from "@/lib/supabase/public";
import type {
  CakeFlavor,
  CakeOccasion,
  Category,
  CategoryWithProducts,
  Dessert,
  EventItem,
  Faq,
  GalleryImage,
  Highlight,
  Product,
  SiteSettings,
} from "@/types/database";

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
  merged.hero_video_url = data.hero_video_url ?? null;
  merged.hero_video_public_id = data.hero_video_public_id ?? null;
  merged.hero_image_url = data.hero_image_url ?? null;
  merged.hero_image_public_id = data.hero_image_public_id ?? null;
  merged.tiktok_url = data.tiktok_url ?? null;
  merged.quick_intro = data.quick_intro ?? null;
  merged.cakes_image_url = data.cakes_image_url ?? null;
  merged.cakes_image_public_id = data.cakes_image_public_id ?? null;
  merged.delivery_text = data.delivery_text ?? null;
  if (!merged.delivery_title) merged.delivery_title = DEFAULT_SETTINGS.delivery_title;
  if (!Array.isArray(merged.cakes_tips)) merged.cakes_tips = DEFAULT_SETTINGS.cakes_tips;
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

/** Products marked "На началната страница" for the home page quick order. Empty without a database. */
export const getQuickProducts = cache(async (): Promise<Product[]> => {
  const menu = await getMenu();
  if (!menu) return [];
  return menu.flatMap((c) => c.products).filter((p) => p.is_featured);
});

export type OccasionCard = { title: string; description: string | null; src: string | null };

export const getCakeOccasions = cache(async (): Promise<OccasionCard[]> => {
  const db = getPublicSupabase();
  const fallback = DEFAULT_CAKE_OCCASIONS.map((o) => ({ title: o.title, description: o.description, src: o.image.src }));
  if (!db) return fallback;
  const { data, error } = await db.from("cake_occasions").select("*").eq("is_visible", true).order("sort_order");
  if (error) {
    logError("cake_occasions", error);
    return fallback;
  }
  return ((data ?? []) as CakeOccasion[]).map((o) => ({ title: o.title, description: o.description, src: o.image_url }));
});

export const getCakeFlavors = cache(async (): Promise<Pick<CakeFlavor, "name" | "description" | "image_url">[]> => {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data, error } = await db.from("cake_flavors").select("*").eq("is_visible", true).order("sort_order");
  if (error) {
    logError("cake_flavors", error);
    return [];
  }
  return ((data ?? []) as CakeFlavor[]).map((f) => ({
    name: f.name,
    description: f.description,
    image_url: f.image_url ?? null,
  }));
});

export type HighlightCard = {
  id: string;
  title: string;
  description: string | null;
  src: string;
  link_url: string | null;
  link_label: string | null;
  price_cents: number | null;
};

/** Visible highlights whose date range includes today (Sofia). */
export const getHighlights = cache(async (): Promise<HighlightCard[]> => {
  const db = getPublicSupabase();
  const fallback = DEFAULT_HIGHLIGHTS.map((h, i) => ({
    id: `fallback-hl-${i}`,
    title: h.title,
    description: null,
    src: h.image.src,
    link_url: h.link_url,
    link_label: h.link_label,
    price_cents: h.price_cents,
  }));
  if (!db) return fallback;
  const { data, error } = await db.from("highlights").select("*").eq("is_visible", true).order("sort_order");
  if (error) {
    logError("highlights", error);
    return fallback;
  }
  const today = sofiaNow().isoDate;
  return ((data ?? []) as Highlight[])
    .filter((h) => (!h.starts_on || h.starts_on <= today) && (!h.ends_on || h.ends_on >= today))
    .map((h) => ({
      id: h.id,
      title: h.title,
      description: h.description,
      src: h.image_url,
      link_url: h.link_url,
      link_label: h.link_label,
      price_cents: h.price_cents ?? null,
    }));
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

export const getDesserts = cache(async (): Promise<Dessert[]> => {
  const db = getPublicSupabase();
  if (!db) return [];
  const { data, error } = await db.from("desserts").select("*").eq("is_visible", true).order("sort_order").order("name");
  if (error) {
    logError("desserts", error);
    return [];
  }
  return (data ?? []) as Dessert[];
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
