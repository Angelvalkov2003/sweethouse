import type { OpeningHoursDay, SiteSettings } from "@/types/database";

/** Default business data. Values in the database (site_settings) take priority. */
export const SITE_NAME = "Sweet House – Розовата къща";
export const SITE_SHORT_NAME = "Sweet House";

export const DEFAULT_HOURS: OpeningHoursDay[] = [1, 2, 3, 4, 5, 6, 7].map((day) => ({
  day,
  open: "08:00",
  close: "20:00",
  closed: false,
}));

export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  phone: "0885 299 977",
  email: "office.sweethouse@gmail.com",
  address: "гр. Стамболийски, ул. „Търговска“ 78",
  maps_url: null,
  opening_hours: DEFAULT_HOURS,
  instagram_url: "https://www.instagram.com/sweethouse.pinkhouse/",
  facebook_url: "https://www.facebook.com/sweethousepinkhouse/",
  parking_note: "Безплатни места на улицата пред сладкарницата и платен паркинг наблизо.",
  promo_text: null,
  promo_sticker: null,
  promo_enabled: false,
  min_lead_days: 1,
  custom_cake_lead_days: 3,
  orders_enabled: true,
  tiktok_url: "https://www.tiktok.com/@sweethouse.pinkhouse",
  menu_enabled: false,
  quick_title: "Поръчай за вкъщи",
  quick_intro: null,
  cakes_title: "Торти по поръчка за всеки повод",
  cakes_intro:
    "Кажи ни повода, а тортата е наша грижа. Правим я на място, с подбрани продукти – от идеята до последната перла.",
  cakes_image_url: null,
  cakes_image_public_id: null,
  cakes_tips: [
    "Цената уточняваме по телефона, когато знаем размера и декорацията.",
    "Снимка за вдъхновение помага много – дори да е от телефона.",
    "Заявката е потвърдена, след като ти се обадим.",
  ],
  hero_video_url: null,
  hero_video_public_id: null,
  hero_image_url: null,
  hero_image_public_id: null,
  highlights_title: "Акценти на седмицата",
  delivery_title: "Доставки и срокове",
  delivery_text: null,
  updated_at: new Date(0).toISOString(),
};

export const SITE = {
  city: "Стамболийски",
  streetAddress: "ул. „Търговска“ 78",
  country: "BG",
  landmark: "на 5 минути от Еко парк Стамболийски",
  region: "близо до Пловдив и Пазарджик",
  instagramHandle: "sweethouse.pinkhouse",
  description:
    "Сладкарница и кафе Sweet House – Розовата къща в Стамболийски, близо до Пловдив и Пазарджик. Торти по поръчка за рожден ден и детски празник, бутикови бенто торти, авторски десерти, кафе и bubble tea.",
} as const;

export const NAV_LINKS = [
  { href: "/menu", label: "Меню" },
  { href: "/torti-po-poruchka", label: "Торти по поръчка" },
  { href: "/sabitiya", label: "Събития" },
  { href: "/za-nas", label: "За нас" },
  /** Same-page jump to „Посети ни“ on the home page – not a separate contacts page. */
  { href: "/#visit", label: "Контакти" },
] as const;

/** Main navigation; "Меню" only while the menu page is switched on in the admin. */
export function navLinks(menuEnabled: boolean) {
  return NAV_LINKS.filter((l) => menuEnabled || l.href !== "/menu");
}

/** Photos shipped with the site (public/images). Used when the database has no images yet. */
export const PHOTOS = {
  heroDesktop: { src: "/images/hero-desktop.webp", alt: "Салонът на Розовата къща с цветни ниши, дивани и маси", width: 1920, height: 1080 },
  heroPhone: { src: "/images/hero-phone.webp", alt: "Витрината на Розовата къща с торти и цъфнала колона", width: 1086, height: 1448 },
  interiorVitrina: { src: "/images/interior-vitrina.webp", alt: "Розовият салон на Sweet House с витрината с торти и цъфнала колона", width: 1086, height: 1448 },
  interiorDivani: { src: "/images/interior-divani.webp", alt: "Розови кадифени дивани и кръгли ниши с цветя в салона", width: 1013, height: 1800 },
  interiorZala: { src: "/images/interior-zala.webp", alt: "Салонът с месингова аплика, дървена маса и витрини", width: 1013, height: 1800 },
  tortaZaiche: { src: "/images/torta-zaiche.webp", alt: "Торта със зайче от фондан, розова панделка и балончета", width: 1024, height: 1280 },
  tortaByala: { src: "/images/torta-byala.webp", alt: "Бяла торта с кремова декорация на поставка", width: 1086, height: 1448 },
  tortaOtSkapoto: { src: "/images/torta-ot-skapoto.webp", alt: "Бяла торта с кремова декорация", width: 1086, height: 1448 },
  tortaMiniMaus: { src: "/images/torta-mini-maus.webp", alt: "Розова детска торта с Мини Маус и пеперуди", width: 1086, height: 1448 },
  tortaVlakche: { src: "/images/torta-vlakche.webp", alt: "Детска торта във формата на влакче", width: 1086, height: 1448 },
  lyubovni: { src: "/images/lyubovni.webp", alt: "Розови кейк попс в кутия с панделка", width: 1086, height: 1448 },
  tarteleti: { src: "/images/tarteleti.webp", alt: "Тарталети с крем, ягоди, малини и боровинки", width: 1086, height: 1448 },
  kolednaKutiya: { src: "/images/koledna-torta-kutiya.webp", alt: "Коледна торта в прозрачна кутия с червена сатенена панделка", width: 1086, height: 1448 },
  kolednaDyado: { src: "/images/koledna-torta-dyado-koleda.webp", alt: "Коледна торта с Дядо Коледа от крем", width: 1086, height: 1448 },
  kolednaElha: { src: "/images/koledna-elha.webp", alt: "Сладкиш във формата на коледна елха", width: 1086, height: 1449 },
  koledniMedenki: { src: "/images/koledni-medenki.webp", alt: "Коледни меденки с картинки", width: 1086, height: 1448 },
  koledniSladoledki: { src: "/images/koledni-sladoledki.webp", alt: "Коледни десерти на клечка в бяла кутия", width: 1086, height: 1448 },
} as const;

export const DEFAULT_GALLERY = [
  PHOTOS.tortaZaiche,
  PHOTOS.tortaMiniMaus,
  PHOTOS.kolednaKutiya,
  PHOTOS.tortaVlakche,
  PHOTOS.kolednaDyado,
  PHOTOS.tortaOtSkapoto,
] as const;

/** Fallback for "За какъв повод?". Must match the seed in supabase/database.sql. */
export const DEFAULT_CAKE_OCCASIONS = [
  { title: "Рожден ден", description: "С името, годините и вкуса, който рожденикът обича.", image: PHOTOS.tortaOtSkapoto },
  { title: "Детски празник", description: "Любим герой, влакче или зайче – кажи ни темата.", image: PHOTOS.tortaMiniMaus },
  { title: "Специален повод", description: "Посрещане на бебе, годишнина или празник у дома.", image: PHOTOS.tortaZaiche },
  { title: "Бенто торта", description: "Малка бутикова торта – за подарък или просто така.", image: PHOTOS.tortaByala },
] as const;

/** Fallback highlights for the home slider. Must match the seed in supabase/database.sql. */
export const DEFAULT_HIGHLIGHTS = [
  {
    title: "Коледна кутия с бисквити",
    image: {
      src: "https://res.cloudinary.com/dx3ynnumm/image/upload/v1797059705/sweethouse/highlights/c2yc55223dcw6vemkxnl.jpg",
      alt: "Коледна кутия с бисквити",
    },
    link_url: null as string | null,
    link_label: null as string | null,
    price_cents: 1500 as number | null,
  },
  {
    title: "Коледни торти",
    image: PHOTOS.kolednaDyado,
    link_url: "/torti-po-poruchka#zayavka",
    link_label: "Виж",
    price_cents: 2700 as number | null,
  },
  {
    title: "Коледни бисквитки с пожелание",
    image: PHOTOS.koledniMedenki,
    link_url: null as string | null,
    link_label: null as string | null,
    price_cents: 290 as number | null,
  },
  {
    title: "Коледно шоколаово руло",
    image: {
      src: "https://res.cloudinary.com/dx3ynnumm/image/upload/v1797062690/sweethouse/highlights/ewmox8io0kk3ttsmft0s.jpg",
      alt: "Коледно шоколадово руло",
    },
    link_url: null as string | null,
    link_label: null as string | null,
    price_cents: 1400 as number | null,
  },
] as const;

export const DEFAULT_FAQS = [
  {
    question: "Къде се намирате?",
    answer:
      "На ул. „Търговска“ 78 в град Стамболийски. Между градовете Пловдив и Пазарджик. На 10 минути от магистралата и на 5 минути от Еко парк Стамболийски",
  },
  {
    question: "Има ли къде да паркирам?",
    answer: "Да. Пред сладкарницата има безплатни места на улицата, а наблизо има и платен паркинг.",
  },
  {
    question: "Какво е работното ви време?",
    answer: "Всеки ден, от понеделник до неделя, от 08:00 до 20:00.",
  },
  {
    question: "Правите ли детски рождени дни и работилници?",
    answer:
      "Да. Организираме детски работилници, рождени дни и тематични събития. Изпрати запитване от страницата „Събития“ или ни се обади на 0885 299 977.",
  },
  {
    question: "Плаща ли се онлайн?",
    answer: "Да. Може да платите чрез банков превод след потвърждение от нас за поръчката.",
  },
  {
    question: "Може ли да платя с карта на място?",
    answer: "Да. Имаме Пос терминал.",
  },
] as const;

/** The 14 EU allergens (Regulation 1169/2011), in Bulgarian. Must match supabase/database.sql. */
export const ALLERGENS = [
  "глутен",
  "ракообразни",
  "яйца",
  "риба",
  "фъстъци",
  "соя",
  "мляко",
  "ядки",
  "целина",
  "горчица",
  "сусам",
  "серен диоксид и сулфити",
  "лупина",
  "мекотели",
] as const;

export const PRODUCT_UNITS = ["бр.", "парче", "кг", "порция", "чаша"] as const;

export const CAKE_OCCASIONS = ["Рожден ден", "Детски празник", "Специален повод", "Бенто торта", "Друго"] as const;
export const EVENT_KINDS = ["Детска работилница", "Рожден ден", "Тематично събитие", "Друго"] as const;
