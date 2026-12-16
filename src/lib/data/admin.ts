import "server-only";
import { DEFAULT_SETTINGS } from "@/config/site";
import { addDays, sofiaNow } from "@/lib/hours";
import { getAdminSupabase } from "@/lib/supabase/admin";
import type {
  CakeFlavor,
  CakeOccasion,
  Category,
  Dessert,
  EventItem,
  Faq,
  GalleryImage,
  Highlight,
  Order,
  OrderStatus,
  OrderType,
  Product,
  SiteSettings,
} from "@/types/database";

/** All admin reads go through the service-role client. Return null when not configured. */

export async function getNewOrdersCount(): Promise<number> {
  const db = getAdminSupabase();
  if (!db) return 0;
  const { count } = await db.from("orders").select("id", { count: "exact", head: true }).eq("status", "new");
  return count ?? 0;
}

export interface OrderFilters {
  status?: OrderStatus | "active" | "all";
  type?: OrderType | "all";
  date?: string;
}

export async function getOrders(filters: OrderFilters = {}): Promise<Order[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  let q = db.from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (filters.status === "active") q = q.in("status", ["new", "confirmed", "in_progress", "ready"]);
  else if (filters.status && filters.status !== "all") q = q.eq("status", filters.status);
  if (filters.type && filters.type !== "all") q = q.eq("type", filters.type);
  if (filters.date) q = q.eq("pickup_date", filters.date);
  const { data, error } = await q;
  if (error) {
    console.error("[admin] orders", error.message);
    return [];
  }
  return data as Order[];
}

export async function getOrder(id: number): Promise<Order | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("orders").select("*").eq("id", id).maybeSingle();
  return (data as Order) ?? null;
}

export async function getUpcomingPickups(): Promise<{ today: Order[]; tomorrow: Order[] } | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const today = sofiaNow().isoDate;
  const tomorrow = addDays(today, 1);
  const { data } = await db
    .from("orders")
    .select("*")
    .in("pickup_date", [today, tomorrow])
    .not("status", "in", "(cancelled,completed)")
    .order("pickup_time", { ascending: true });
  const rows = (data ?? []) as Order[];
  return { today: rows.filter((o) => o.pickup_date === today), tomorrow: rows.filter((o) => o.pickup_date === tomorrow) };
}

export async function getAdminCategories(): Promise<Category[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("categories").select("*").order("sort_order").order("name");
  return (data ?? []) as Category[];
}

export async function getAdminProducts(): Promise<Product[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("products").select("*").order("sort_order").order("name");
  return (data ?? []) as Product[];
}

export async function getAdminProduct(id: string): Promise<Product | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("products").select("*").eq("id", id).maybeSingle();
  return (data as Product) ?? null;
}

export async function getAdminCategory(id: string): Promise<Category | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("categories").select("*").eq("id", id).maybeSingle();
  return (data as Category) ?? null;
}

export async function getSampleCount(): Promise<number> {
  const db = getAdminSupabase();
  if (!db) return 0;
  const { count } = await db.from("products").select("id", { count: "exact", head: true }).eq("is_sample", true);
  return count ?? 0;
}

export async function getAdminEvents(): Promise<EventItem[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("events").select("*").order("starts_at", { ascending: false });
  return (data ?? []) as EventItem[];
}

export async function getAdminEvent(id: string): Promise<EventItem | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("events").select("*").eq("id", id).maybeSingle();
  return (data as EventItem) ?? null;
}

export async function getAdminGallery(): Promise<GalleryImage[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("gallery_images").select("*").order("sort_order");
  return (data ?? []) as GalleryImage[];
}

export async function getAdminHighlights(): Promise<Highlight[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("highlights").select("*").order("sort_order");
  return (data ?? []) as Highlight[];
}

export async function getAdminHighlight(id: string): Promise<Highlight | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("highlights").select("*").eq("id", id).maybeSingle();
  return (data as Highlight) ?? null;
}

export async function getAdminDesserts(): Promise<Dessert[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("desserts").select("*").order("sort_order").order("name");
  return (data ?? []) as Dessert[];
}

export async function getAdminDessert(id: string): Promise<Dessert | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("desserts").select("*").eq("id", id).maybeSingle();
  return (data as Dessert) ?? null;
}

export async function getAdminCakeOccasions(): Promise<CakeOccasion[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("cake_occasions").select("*").order("sort_order");
  return (data ?? []) as CakeOccasion[];
}

export async function getAdminCakeFlavors(): Promise<CakeFlavor[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("cake_flavors").select("*").order("sort_order");
  return (data ?? []) as CakeFlavor[];
}

export async function getAdminFaqs(): Promise<Faq[] | null> {
  const db = getAdminSupabase();
  if (!db) return null;
  const { data } = await db.from("faqs").select("*").order("sort_order");
  return (data ?? []) as Faq[];
}

export async function getAdminSettings(): Promise<SiteSettings> {
  const db = getAdminSupabase();
  if (!db) return DEFAULT_SETTINGS;
  const { data } = await db.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return data ? ({ ...DEFAULT_SETTINGS, ...data } as SiteSettings) : DEFAULT_SETTINGS;
}
