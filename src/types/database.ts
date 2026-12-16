/**
 * Database types. Keep in sync with supabase/database.sql (same commit).
 */

export type OrderType = "menu" | "custom_cake" | "event";
export type OrderStatus = "new" | "confirmed" | "in_progress" | "ready" | "completed" | "cancelled";

export interface OpeningHoursDay {
  /** 1 = Monday … 7 = Sunday */
  day: number;
  open: string; // "08:00"
  close: string; // "20:00"
  closed: boolean;
}

export interface SiteSettings {
  id: 1;
  phone: string;
  email: string;
  address: string;
  maps_url: string | null;
  opening_hours: OpeningHoursDay[];
  instagram_url: string | null;
  facebook_url: string | null;
  parking_note: string | null;
  promo_text: string | null;
  promo_sticker: string | null;
  promo_enabled: boolean;
  min_lead_days: number;
  custom_cake_lead_days: number;
  orders_enabled: boolean;
  tiktok_url: string | null;
  /** The public /menu page. Hidden while the menu is being prepared. */
  menu_enabled: boolean;
  /** Home page "quick order" block (featured products). */
  quick_title: string;
  quick_intro: string | null;
  /** Custom cakes page intro and the "good to know" notes. */
  cakes_title: string;
  cakes_intro: string;
  cakes_image_url: string | null;
  cakes_image_public_id: string | null;
  cakes_tips: string[];
  /** Home page banner: a muted looping video (Cloudinary) and/or a wide image (poster and fallback). */
  hero_video_url: string | null;
  hero_video_public_id: string | null;
  hero_image_url: string | null;
  hero_image_public_id: string | null;
  highlights_title: string;
  /** Footer link + /dostavki. Empty text hides both. */
  delivery_title: string;
  delivery_text: string | null;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  image_public_id: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  price_cents: number | null;
  price_prefix: string | null;
  unit: string;
  allergens: string[];
  tags: string[];
  image_url: string | null;
  image_public_id: string | null;
  is_featured: boolean;
  is_visible: boolean;
  is_orderable: boolean;
  is_sample: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price_cents: number | null;
  unit: string;
}

export interface ReferenceImage {
  url: string;
  public_id: string;
}

export interface Order {
  id: number;
  type: OrderType;
  status: OrderStatus;
  customer_name: string;
  phone: string;
  email: string | null;
  pickup_date: string | null;
  pickup_time: string | null;
  items: OrderItem[];
  estimated_total_cents: number | null;
  details: Record<string, string | number | null>;
  reference_images: ReferenceImage[];
  customer_note: string | null;
  admin_note: string | null;
  consent_at: string;
  ip_hash: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  starts_at: string;
  ends_at: string | null;
  price_cents: number | null;
  image_url: string | null;
  image_public_id: string | null;
  capacity: number | null;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  public_id: string | null;
  alt: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

/** A highlight of the week/month in the home page slider. */
export interface Highlight {
  id: string;
  title: string;
  description: string | null;
  image_url: string;
  image_public_id: string | null;
  link_url: string | null;
  link_label: string | null;
  /** Optional price shown under the highlight (euro cents). */
  price_cents: number | null;
  /** Shown from / until these dates (inclusive, Europe/Sofia). Null = no limit. */
  starts_on: string | null;
  ends_on: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

/** Catalog item on „Нашите десерти“. */
export interface Dessert {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  /** e.g. "180 г" or "парче ~120 г" */
  weight_label: string | null;
  price_cents: number | null;
  price_prefix: string | null;
  unit: string;
  allergens: string[];
  image_url: string | null;
  image_public_id: string | null;
  sort_order: number;
  is_visible: boolean;
  is_orderable: boolean;
  created_at: string;
  updated_at: string;
}

/** "За какъв повод?" on the custom cakes page. */
export interface CakeOccasion {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  image_public_id: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

/** Cake fillings: listed on the custom cakes page and offered in the order form's dropdown. */
export interface CakeFlavor {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  image_public_id: string | null;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminLoginAttempt {
  id: number;
  ip_hash: string;
  attempted_at: string;
  success: boolean;
}

export type CategoryWithProducts = Category & { products: Product[] };

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  menu: "От менюто",
  custom_cake: "Торта по поръчка",
  event: "Събитие",
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Нова",
  confirmed: "Потвърдена",
  in_progress: "В изпълнение",
  ready: "Готова",
  completed: "Завършена",
  cancelled: "Отказана",
};

export const ORDER_STATUSES: OrderStatus[] = ["new", "confirmed", "in_progress", "ready", "completed", "cancelled"];
