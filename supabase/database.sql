-- =====================================================================
-- Sweet House – Розовата къща · схема + seed (snapshot от живата база)
--
-- ВНИМАНИЕ: този файл изтрива всички данни на сайта и създава базата наново.
-- Seed-ът включва съдържанието от админ панела (категории, продукти, вкусове,
-- акценти, галерия, FAQ, събития, настройки). Без поръчки и login опити.
--
-- Пуска се целият в Supabase → SQL Editor. Това е единственият SQL файл
-- на проекта: всяка промяна по схемата се прави тук (без migrations).
-- Не пипа системните схеми на Supabase (auth, storage и др.).
--
-- Повторно експортиране: node scripts/export-live-db.mjs
--                       && node scripts/generate-database-sql.mjs
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Изтриване на старата база на сайта
-- ---------------------------------------------------------------------
drop table if exists public.admin_login_attempts cascade;
drop table if exists public.highlights cascade;
drop table if exists public.desserts cascade;
drop table if exists public.cake_flavors cascade;
drop table if exists public.cake_occasions cascade;
drop table if exists public.faqs cascade;
drop table if exists public.gallery_images cascade;
drop table if exists public.events cascade;
drop table if exists public.orders cascade;
drop table if exists public.products cascade;
drop table if exists public.categories cascade;
drop table if exists public.site_settings cascade;

drop function if exists public.set_updated_at() cascade;
drop function if exists public.is_valid_allergen_list(text[]) cascade;

drop type if exists public.order_type cascade;
drop type if exists public.order_status cascade;

-- ---------------------------------------------------------------------
-- 2. Типове и помощни функции
-- ---------------------------------------------------------------------
create type public.order_type as enum ('menu', 'custom_cake', 'event');
create type public.order_status as enum ('new', 'confirmed', 'in_progress', 'ready', 'completed', 'cancelled');

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 14-те алергена от ЕС (Регламент 1169/2011), на български
create function public.is_valid_allergen_list(list text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select list <@ array[
    'глутен', 'ракообразни', 'яйца', 'риба', 'фъстъци', 'соя', 'мляко',
    'ядки', 'целина', 'горчица', 'сусам', 'серен диоксид и сулфити',
    'лупина', 'мекотели'
  ]::text[];
$$;

-- ---------------------------------------------------------------------
-- 3. Таблици
-- ---------------------------------------------------------------------

-- Настройки на сайта: винаги точно един ред (id = 1)
create table public.site_settings (
  id                     smallint primary key default 1 check (id = 1),
  phone                  text not null,
  email                  text not null,
  address                text not null,
  maps_url               text,
  opening_hours          jsonb not null,
  instagram_url          text,
  facebook_url           text,
  parking_note           text,
  promo_text             text,
  promo_sticker          text,
  promo_enabled          boolean not null default false,
  min_lead_days          smallint not null default 1 check (min_lead_days between 0 and 60),
  custom_cake_lead_days  smallint not null default 3 check (custom_cake_lead_days between 0 and 90),
  orders_enabled         boolean not null default true,
  tiktok_url             text,
  -- Страница „Меню“ (скрита, докато менюто се подготвя)
  menu_enabled           boolean not null default false,
  -- „Поръчай за вкъщи“ на началната страница (продуктите с „На началната страница“)
  quick_title            text not null default 'Поръчай за вкъщи' check (length(trim(quick_title)) > 0),
  quick_intro            text,
  -- Страница „Торти по поръчка“
  cakes_title            text not null default 'Торти по поръчка за всеки повод' check (length(trim(cakes_title)) > 0),
  cakes_intro            text not null default '',
  cakes_image_url        text,
  cakes_image_public_id  text,
  cakes_tips             text[] not null default '{}',
  -- Банерът на началната страница: видео и/или широка снимка (Cloudinary)
  hero_video_url         text,
  hero_video_public_id   text,
  hero_image_url         text,
  hero_image_public_id   text,
  highlights_title       text not null default 'Акценти на седмицата' check (length(trim(highlights_title)) > 0),
  -- Footer / page „Доставки“ – empty text hides the page and the link
  delivery_title         text not null default 'Доставки и срокове' check (length(trim(delivery_title)) > 0),
  delivery_text          text,
  updated_at             timestamptz not null default now(),
  constraint opening_hours_is_array check (jsonb_typeof(opening_hours) = 'array')
);

create table public.categories (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (length(trim(name)) > 0),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description      text,
  image_url        text,
  image_public_id  text,
  sort_order       integer not null default 0,
  is_visible       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.products (
  id               uuid primary key default gen_random_uuid(),
  category_id      uuid not null references public.categories (id) on delete restrict,
  name             text not null check (length(trim(name)) > 0),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description      text,
  price_cents      integer check (price_cents is null or price_cents >= 0),
  price_prefix     text,
  unit             text not null default 'бр.' check (unit in ('бр.', 'парче', 'кг', 'порция', 'чаша')),
  allergens        text[] not null default '{}' check (public.is_valid_allergen_list(allergens)),
  tags             text[] not null default '{}',
  image_url        text,
  image_public_id  text,
  is_featured      boolean not null default false,
  is_visible       boolean not null default true,
  is_orderable     boolean not null default false,
  is_sample        boolean not null default false,
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Номерът се показва като SH-1001
create table public.orders (
  id                     bigint generated always as identity (start with 1001) primary key,
  type                   public.order_type not null,
  status                 public.order_status not null default 'new',
  customer_name          text not null check (length(trim(customer_name)) between 2 and 120),
  phone                  text not null check (length(phone) between 6 and 20),
  email                  text,
  pickup_date            date,
  pickup_time            time,
  items                  jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  estimated_total_cents  integer check (estimated_total_cents is null or estimated_total_cents >= 0),
  details                jsonb not null default '{}'::jsonb check (jsonb_typeof(details) = 'object'),
  reference_images       jsonb not null default '[]'::jsonb check (jsonb_typeof(reference_images) = 'array'),
  customer_note          text,
  admin_note             text,
  consent_at             timestamptz not null,
  ip_hash                text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create table public.events (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (length(trim(title)) > 0),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description      text,
  starts_at        timestamptz not null,
  ends_at          timestamptz,
  price_cents      integer check (price_cents is null or price_cents >= 0),
  image_url        text,
  image_public_id  text,
  capacity         integer check (capacity is null or capacity > 0),
  is_visible       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint events_end_after_start check (ends_at is null or ends_at >= starts_at)
);

create table public.gallery_images (
  id          uuid primary key default gen_random_uuid(),
  url         text not null,
  public_id   text,
  alt         text not null check (length(trim(alt)) > 0),
  sort_order  integer not null default 0,
  is_visible  boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Каталог „Нашите десерти“
create table public.desserts (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (length(trim(name)) > 0),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description      text,
  weight_label     text,
  price_cents      integer check (price_cents is null or price_cents >= 0),
  price_prefix     text,
  unit             text not null default 'бр.' check (unit in ('бр.', 'парче', 'кг', 'порция', 'чаша')),
  allergens        text[] not null default '{}' check (public.is_valid_allergen_list(allergens)),
  image_url        text,
  image_public_id  text,
  sort_order       integer not null default 0,
  is_visible       boolean not null default true,
  is_orderable     boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Акценти на седмицата/месеца (слайдърът на началната страница)
create table public.highlights (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (length(trim(title)) > 0),
  description      text,
  image_url        text not null,
  image_public_id  text,
  link_url         text check (link_url is null or link_url ~ '^(/|https://)'),
  link_label       text,
  price_cents      integer check (price_cents is null or price_cents >= 0),
  starts_on        date,
  ends_on          date,
  sort_order       integer not null default 0,
  is_visible       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint highlights_end_after_start check (ends_on is null or starts_on is null or ends_on >= starts_on)
);

-- „За какъв повод?“ на страница „Торти по поръчка“
create table public.cake_occasions (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (length(trim(title)) > 0),
  description      text,
  image_url        text,
  image_public_id  text,
  sort_order       integer not null default 0,
  is_visible       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Вкусовете за торти: списък на страницата и падащо меню във формата
create table public.cake_flavors (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (length(trim(name)) > 0),
  description      text,
  image_url        text,
  image_public_id  text,
  sort_order       integer not null default 0,
  is_visible       boolean not null default true,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.faqs (
  id          uuid primary key default gen_random_uuid(),
  question    text not null check (length(trim(question)) > 0),
  answer      text not null check (length(trim(answer)) > 0),
  sort_order  integer not null default 0,
  is_visible  boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.admin_login_attempts (
  id            bigint generated always as identity primary key,
  ip_hash       text not null,
  attempted_at  timestamptz not null default now(),
  success       boolean not null default false
);

-- ---------------------------------------------------------------------
-- 4. Индекси и тригери
-- ---------------------------------------------------------------------
create index categories_sort_idx       on public.categories (sort_order) where is_visible;
create index products_category_idx     on public.products (category_id, sort_order);
create index products_featured_idx     on public.products (is_featured) where is_featured and is_visible;
create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_pickup_idx         on public.orders (pickup_date);
create index orders_ip_created_idx     on public.orders (ip_hash, created_at desc);
create index events_starts_idx         on public.events (starts_at) where is_visible;
create index gallery_sort_idx          on public.gallery_images (sort_order) where is_visible;
create index desserts_sort_idx         on public.desserts (sort_order) where is_visible;
create index highlights_sort_idx       on public.highlights (sort_order) where is_visible;
create index cake_occasions_sort_idx   on public.cake_occasions (sort_order) where is_visible;
create index cake_flavors_sort_idx     on public.cake_flavors (sort_order) where is_visible;
create index faqs_sort_idx             on public.faqs (sort_order) where is_visible;
create index login_attempts_ip_idx     on public.admin_login_attempts (ip_hash, attempted_at desc);

create trigger site_settings_updated_at  before update on public.site_settings  for each row execute function public.set_updated_at();
create trigger categories_updated_at     before update on public.categories     for each row execute function public.set_updated_at();
create trigger products_updated_at       before update on public.products       for each row execute function public.set_updated_at();
create trigger orders_updated_at         before update on public.orders         for each row execute function public.set_updated_at();
create trigger events_updated_at         before update on public.events         for each row execute function public.set_updated_at();
create trigger gallery_images_updated_at before update on public.gallery_images for each row execute function public.set_updated_at();
create trigger desserts_updated_at       before update on public.desserts       for each row execute function public.set_updated_at();
create trigger highlights_updated_at     before update on public.highlights     for each row execute function public.set_updated_at();
create trigger cake_occasions_updated_at before update on public.cake_occasions for each row execute function public.set_updated_at();
create trigger cake_flavors_updated_at   before update on public.cake_flavors   for each row execute function public.set_updated_at();
create trigger faqs_updated_at           before update on public.faqs           for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. Row Level Security
--    Анонимните потребители само четат видимото съдържание.
--    orders и admin_login_attempts нямат публични политики:
--    достъп само със service role (от сървъра).
-- ---------------------------------------------------------------------
alter table public.site_settings        enable row level security;
alter table public.categories           enable row level security;
alter table public.products             enable row level security;
alter table public.orders               enable row level security;
alter table public.events               enable row level security;
alter table public.gallery_images       enable row level security;
alter table public.desserts             enable row level security;
alter table public.highlights           enable row level security;
alter table public.cake_occasions       enable row level security;
alter table public.cake_flavors         enable row level security;
alter table public.faqs                 enable row level security;
alter table public.admin_login_attempts enable row level security;

create policy "Публично четене на настройките" on public.site_settings
  for select to anon, authenticated using (true);

create policy "Публично четене на видимите категории" on public.categories
  for select to anon, authenticated using (is_visible);

create policy "Публично четене на видимите продукти" on public.products
  for select to anon, authenticated
  using (
    is_visible
    and exists (select 1 from public.categories c where c.id = category_id and c.is_visible)
  );

create policy "Публично четене на видимите събития" on public.events
  for select to anon, authenticated using (is_visible);

create policy "Публично четене на видимите снимки" on public.gallery_images
  for select to anon, authenticated using (is_visible);

create policy "Публично четене на видимите десерти" on public.desserts
  for select to anon, authenticated using (is_visible);

create policy "Публично четене на видимите акценти" on public.highlights
  for select to anon, authenticated using (is_visible);

create policy "Публично четене на видимите поводи" on public.cake_occasions
  for select to anon, authenticated using (is_visible);

create policy "Публично четене на видимите вкусове" on public.cake_flavors
  for select to anon, authenticated using (is_visible);

create policy "Публично четене на видимите въпроси" on public.faqs
  for select to anon, authenticated using (is_visible);

-- Права за Data API – изрично, за да работи и когато в Supabase е изключено
-- „Grant API access to new tables automatically“.
--   service_role (само сървърът) – пълен достъп;
--   anon / authenticated – само четене на публичното съдържание (RLS филтрира видимото).
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

revoke all on all tables in schema public from anon, authenticated;
grant select on public.site_settings, public.categories, public.products,
  public.events, public.gallery_images, public.desserts, public.highlights, public.cake_occasions, public.cake_flavors,
  public.faqs to anon, authenticated;
-- orders и admin_login_attempts: без никакви права за anon / authenticated.

-- ---------------------------------------------------------------------
-- 6. Начални данни
--    Snapshot от живата база (съдържанието от админ панела).
--    Експортирано: 2026-12-15. Без orders / admin_login_attempts.
-- ---------------------------------------------------------------------

insert into public.site_settings (
  id, phone, email, address, maps_url, opening_hours,
  instagram_url, facebook_url, tiktok_url, parking_note,
  promo_text, promo_sticker, promo_enabled,
  min_lead_days, custom_cake_lead_days, orders_enabled,
  menu_enabled, quick_title, quick_intro,
  cakes_title, cakes_intro, cakes_image_url, cakes_image_public_id, cakes_tips,
  hero_video_url, hero_video_public_id, hero_image_url, hero_image_public_id,
  highlights_title, delivery_title, delivery_text, updated_at
) values (
  1,
  '0885 299 977',
  'office.sweethouse@gmail.com',
  'гр. Стамболийски, ул. „Търговска“ 78',
  null,
  '[{"day":1,"open":"08:00","close":"20:00","closed":false},{"day":2,"open":"08:00","close":"20:00","closed":false},{"day":3,"open":"08:00","close":"20:00","closed":false},{"day":4,"open":"08:00","close":"20:00","closed":false},{"day":5,"open":"08:00","close":"20:00","closed":false},{"day":6,"open":"08:00","close":"20:00","closed":false},{"day":7,"open":"08:00","close":"20:00","closed":false}]'::jsonb,
  'https://www.instagram.com/sweethouse.pinkhouse/',
  'https://www.facebook.com/sweethousepinkhouse/',
  'https://www.tiktok.com/@sweethouse.pinkhouse',
  'Безплатни места на улицата пред сладкарницата и платен паркинг наблизо.',
  null,
  null,
  false,
  1,
  3,
  true,
  false,
  'Поръчай за вкъщи',
  null,
  'Торти по поръчка за всеки повод',
  'Кажи ни повода, а тортата е наша грижа. Правим я на място, с подбрани продукти – от идеята до последната перла.',
  null,
  null,
  array['Цената уточняваме по телефона, когато знаем размера и декорацията.', 'Снимка за вдъхновение помага много – дори да е от телефона.', 'Заявката е потвърдена, след като ти се обадим.'],
  null,
  null,
  null,
  null,
  'Акценти на седмицата',
  'Доставки и срокове',
  null,
  '2026-12-11T00:12:13.603977+00:00'::timestamptz
);

insert into public.categories (
  id, name, slug, description, image_url, image_public_id,
  sort_order, is_visible, created_at, updated_at
) values
  ('68fce371-7069-4f1e-9538-78881e3a4253'::uuid, 'Вкусове', 'vkusove', null, null, null, 10, true, '2026-12-08T12:45:23.356625+00:00'::timestamptz, '2026-12-08T14:03:04.431064+00:00'::timestamptz),
  ('983e1b19-ee73-4078-a5d6-73f2f782aab6'::uuid, 'Торти по поръчка', 'torti-po-poruchka', 'За рожден ден, детски празник и специален повод.', '/images/torta-mini-maus.webp', null, 20, false, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-10T09:40:59.689535+00:00'::timestamptz),
  ('dd92f4c2-651c-4e9d-8a5a-29e438975f76'::uuid, 'Бенто торти', 'bento-torti', 'Малки бутикови торти – за повод, за подарък или просто така.', '/images/torta-byala.webp', null, 30, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T14:03:04.430954+00:00'::timestamptz),
  ('a98c4a33-2728-4d05-83df-9ce59d359182'::uuid, 'Десерти', 'deserti', 'Авторски десерти, приготвени на място.', '/images/lyubovni.webp', null, 40, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T14:03:04.441794+00:00'::timestamptz),
  ('ffe58079-8891-4cf1-9e73-7bf1f6d3507c'::uuid, 'Коледни десерти', 'sladkishi', null, '/images/tarteleti.webp', null, 50, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T14:03:04.442071+00:00'::timestamptz),
  ('5ad9a7d6-34ee-4369-83a8-482017c2045e'::uuid, 'Кафе', 'kafe', null, null, null, 60, false, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T14:03:04.428381+00:00'::timestamptz),
  ('16906bb1-ca56-430d-926e-d3cf6adc8b74'::uuid, 'Bubble tea', 'bubble-tea', null, null, null, 70, false, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T14:03:04.467281+00:00'::timestamptz),
  ('99837992-0e8b-48b6-a090-301ba4d553b8'::uuid, 'Освежаващи напитки', 'napitki', null, null, null, 80, false, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T14:03:04.434224+00:00'::timestamptz);

insert into public.products (
  id, category_id, name, slug, description, price_cents, price_prefix, unit,
  allergens, tags, image_url, image_public_id,
  is_featured, is_visible, is_orderable, is_sample, sort_order,
  created_at, updated_at
) values
  ('1b6fb65e-3680-4da9-868f-787092162d80'::uuid, 'dd92f4c2-651c-4e9d-8a5a-29e438975f76'::uuid, 'Бенто торта', 'bento-torta', 'Бенто тортата може да бъде нарисувана по ваш дизайн или наш, който е съобразен в вашият повод.

размер: Д/В 10х6см', 2200, 'от', 'бр.', array['глутен', 'яйца', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796732882/sweethouse/products/ohtwyavigun0fhinro1e.jpg', 'sweethouse/products/ohtwyavigun0fhinro1e', false, true, true, false, 10, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T12:29:07.456974+00:00'::timestamptz),
  ('f748b50c-6f26-43b1-b592-1831df2df321'::uuid, 'ffe58079-8891-4cf1-9e73-7bf1f6d3507c'::uuid, 'Бисквити с фондан', 'tarteleti', null, 290, null, 'бр.', array['глутен', 'яйца', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796732555/sweethouse/products/nqdolshataqyjtdiizfn.jpg', 'sweethouse/products/nqdolshataqyjtdiizfn', true, true, true, false, 10, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T12:23:55.419567+00:00'::timestamptz),
  ('3c0b3554-6750-4fd8-b92a-2f5a17fe40bd'::uuid, '5ad9a7d6-34ee-4369-83a8-482017c2045e'::uuid, 'Еспресо', 'espreso', 'Примерен продукт – смени описанието и цената.', 180, null, 'чаша', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496195/sweethouse/products/espreso.jpg', null, false, true, false, true, 10, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T18:43:44.217161+00:00'::timestamptz),
  ('c47e0214-84c7-4abf-a45d-e89d6f740968'::uuid, '99837992-0e8b-48b6-a090-301ba4d553b8'::uuid, 'Лимонада', 'limonada', 'Примерен продукт – смени описанието и цената.', 390, null, 'чаша', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496199/sweethouse/products/limonada.jpg', null, false, true, false, true, 10, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T18:43:44.635951+00:00'::timestamptz),
  ('35bb94a1-27be-43e7-b1a0-cf216c7a01e6'::uuid, '983e1b19-ee73-4078-a5d6-73f2f782aab6'::uuid, 'Торта за празник', 'torta-za-rozhden-den', 'Торта с изчистена визия', 4500, null, 'бр.', array['глутен', 'яйца', 'фъстъци', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796894471/sweethouse/products/qytopisnmkrdid1gfnm3.jpg', 'sweethouse/products/qytopisnmkrdid1gfnm3', false, false, true, false, 10, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-10T09:39:53.64713+00:00'::timestamptz),
  ('d4566efc-1a57-4126-8e4e-564543f1b0d5'::uuid, 'a98c4a33-2728-4d05-83df-9ce59d359182'::uuid, 'Торта на деня + кафе', 'torta-na-deniya-kafe', 'вкус на деня и кафе', 500, null, 'порция', '{}'::text[], array['промоция'], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796893917/sweethouse/products/x9joqyxasmv6hhirraej.jpg', 'sweethouse/products/x9joqyxasmv6hhirraej', false, true, false, false, 10, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-10T09:12:55.474509+00:00'::timestamptz),
  ('72cb611b-d669-4ba9-ab25-60712ff1c200'::uuid, '68fce371-7069-4f1e-9538-78881e3a4253'::uuid, 'Шоко криспи', 'shoko-krispi', 'Шоколадова торта, която предлага два начина на консумация - за по-плътен вкус, консумирайте веднага, след като я извадите от хладилник. За по-нежен и мек вкус, изчакайте тортата за около 10 мин на стайна температура, преди да я консумирате.', null, null, 'бр.', array['глутен', 'яйца', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796734319/sweethouse/products/kdgrk5v1m1ejmizyo9ua.jpg', 'sweethouse/products/kdgrk5v1m1ejmizyo9ua', false, true, false, false, 10, '2026-12-08T12:54:09.948751+00:00'::timestamptz, '2026-12-08T12:54:09.948751+00:00'::timestamptz),
  ('c0c9d7c3-313f-47d9-b47e-839282dadf1d'::uuid, '16906bb1-ca56-430d-926e-d3cf6adc8b74'::uuid, 'Bubble tea', 'bubble-tea-klasicheski', 'Bubble tea с вкус на ягода или манго', null, null, 'чаша', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796731709/sweethouse/products/scfuyoodxzjoiu4okyt8.jpg', 'sweethouse/products/scfuyoodxzjoiu4okyt8', false, true, false, false, 10, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T12:13:53.337743+00:00'::timestamptz),
  ('46962f06-b37c-4c2d-9680-3badf164ac8d'::uuid, 'a98c4a33-2728-4d05-83df-9ce59d359182'::uuid, 'Авторски десерт', 'avtorski-desert', 'Примерен продукт – смени описанието и цената.', 550, null, 'парче', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496191/sweethouse/products/avtorski-desert.webp', null, false, true, true, true, 20, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T18:43:43.80362+00:00'::timestamptz),
  ('43067df8-d050-4bbf-a050-f1d3dea9ecda'::uuid, 'dd92f4c2-651c-4e9d-8a5a-29e438975f76'::uuid, 'Бенто торта с надпис', 'bento-torta-s-nadpis', 'Примерен продукт – смени описанието и цената.', 2100, null, 'бр.', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496190/sweethouse/products/bento-torta-s-nadpis.jpg', null, false, false, true, false, 20, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T12:29:49.150107+00:00'::timestamptz),
  ('5c92797c-daf3-44af-a5a8-1f7ee263bab5'::uuid, '5ad9a7d6-34ee-4369-83a8-482017c2045e'::uuid, 'Капучино', 'kapuchino', 'Примерен продукт – смени описанието и цената.', 290, null, 'чаша', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496196/sweethouse/products/kapuchino.jpg', null, false, true, false, true, 20, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T18:43:44.321972+00:00'::timestamptz),
  ('0f08f5d6-3ec1-4bdd-a630-9a31cdf6140a'::uuid, '99837992-0e8b-48b6-a090-301ba4d553b8'::uuid, 'Студена напитка', 'studena-napitka', 'Примерен продукт – смени описанието и цената.', 350, null, 'чаша', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496200/sweethouse/products/studena-napitka.jpg', null, false, true, false, true, 20, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T18:43:44.731787+00:00'::timestamptz),
  ('c79f4aca-97cf-4eed-99a2-5fdc545992dd'::uuid, '983e1b19-ee73-4078-a5d6-73f2f782aab6'::uuid, 'Торта за детски празник', 'torta-za-detski-praznik', 'Примерен продукт – смени описанието и цената.', 3500, null, 'кг', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496186/sweethouse/products/torta-za-detski-praznik.webp', null, false, false, false, true, 20, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-10T09:39:55.560446+00:00'::timestamptz),
  ('408b9c2b-c6cf-4639-a344-203b0daf19a6'::uuid, '68fce371-7069-4f1e-9538-78881e3a4253'::uuid, 'Шамфъстък и малина', 'shamfastak-i-malina', null, null, null, 'бр.', array['глутен', 'яйца', 'фъстъци', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796738696/sweethouse/products/zwpzrh3oe0lfjxqkj9vz.jpg', 'sweethouse/products/zwpzrh3oe0lfjxqkj9vz', false, true, false, false, 20, '2026-12-08T14:05:16.610521+00:00'::timestamptz, '2026-12-08T14:05:16.610521+00:00'::timestamptz),
  ('03f3a29d-ce08-417e-98e7-fe1a14ce4802'::uuid, 'ffe58079-8891-4cf1-9e73-7bf1f6d3507c'::uuid, 'Шоколадово руло', 'sladkish-na-deniya', 'Шоколоадово руло с криспи (хрупкави) шоколадови топчета', 1400, null, 'бр.', array['глутен', 'яйца', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796733110/sweethouse/products/leol9i6l5i5w6zovd0le.jpg', 'sweethouse/products/leol9i6l5i5w6zovd0le', false, true, true, false, 20, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T12:33:05.563794+00:00'::timestamptz),
  ('4483bd05-61bb-401e-8282-78693de822ec'::uuid, '16906bb1-ca56-430d-926e-d3cf6adc8b74'::uuid, 'Bubble tea плодов', 'bubble-tea-plodov', 'Примерен продукт – смени описанието и цената.', 490, null, 'чаша', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496198/sweethouse/products/bubble-tea-plodov.jpg', null, false, false, false, false, 20, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-08T12:12:47.953938+00:00'::timestamptz),
  ('1aca3f5f-866d-4516-9588-b5773791f609'::uuid, '983e1b19-ee73-4078-a5d6-73f2f782aab6'::uuid, 'Торта за специален повод', 'torta-za-specialen-povod', 'Примерен продукт – смени описанието и цената.', 3800, null, 'кг', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496187/sweethouse/products/torta-za-specialen-povod.webp', null, false, false, false, true, 30, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-10T09:39:56.256351+00:00'::timestamptz),
  ('fa47e90c-b977-45a1-ae9a-d0fb2623b485'::uuid, '68fce371-7069-4f1e-9538-78881e3a4253'::uuid, 'Фереро', 'ferero', null, null, null, 'бр.', array['глутен', 'яйца', 'фъстъци', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796738748/sweethouse/products/nbmpwnvte2vzutlozqpn.jpg', 'sweethouse/products/nbmpwnvte2vzutlozqpn', false, true, false, false, 30, '2026-12-08T14:06:04.295803+00:00'::timestamptz, '2026-12-08T14:06:04.295803+00:00'::timestamptz),
  ('24143702-0a7a-44b4-a6d0-b91fae7d83f9'::uuid, 'a98c4a33-2728-4d05-83df-9ce59d359182'::uuid, 'Чийзкейк', 'chiizkeik', 'Примерен продукт – смени описанието и цената.', 490, null, 'парче', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496192/sweethouse/products/chiizkeik.jpg', null, false, true, true, true, 30, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T18:43:43.918669+00:00'::timestamptz),
  ('f8cdabb7-1a21-47c2-95bf-09d165ef8ffc'::uuid, '68fce371-7069-4f1e-9538-78881e3a4253'::uuid, 'Малинова симфония', 'malinova-simfoniya', null, null, null, 'бр.', '{}'::text[], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796738828/sweethouse/products/bmqwigu1zymee7lqjnxh.jpg', 'sweethouse/products/bmqwigu1zymee7lqjnxh', false, true, false, false, 40, '2026-12-08T14:07:11.380563+00:00'::timestamptz, '2026-12-08T14:07:11.380563+00:00'::timestamptz),
  ('012be07c-265e-4af9-b4ca-7f1f228d58e9'::uuid, '68fce371-7069-4f1e-9538-78881e3a4253'::uuid, 'Black Forest', 'black-forest', null, null, null, 'бр.', array['глутен', 'яйца', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796738873/sweethouse/products/dazxvcxfgcwajnuf94xb.jpg', 'sweethouse/products/dazxvcxfgcwajnuf94xb', false, true, false, false, 50, '2026-12-08T14:08:01.641912+00:00'::timestamptz, '2026-12-08T14:08:01.641912+00:00'::timestamptz),
  ('b8159e34-283c-4a8e-917f-fba097590c34'::uuid, '68fce371-7069-4f1e-9538-78881e3a4253'::uuid, 'Спекулос', 'spekulos', null, null, null, 'бр.', array['глутен', 'яйца', 'фъстъци', 'мляко'], '{}'::text[], 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796738909/sweethouse/products/ordxx82tsdbm9ymnffok.jpg', 'sweethouse/products/ordxx82tsdbm9ymnffok', false, true, false, false, 60, '2026-12-08T14:08:43.042504+00:00'::timestamptz, '2026-12-08T14:08:43.042504+00:00'::timestamptz);

insert into public.events (
  id, title, slug, description, starts_at, ends_at, price_cents,
  image_url, image_public_id, capacity, is_visible, created_at, updated_at
) values
  ('5214ba02-15b7-43b8-aebe-519c21bac461'::uuid, 'Детска коледна работилница', 'detska-koledna-rabotilnitsa-mxel2o25', 'Тази неделя ще прекараме един коледен следобед. Рисуваме коледни фигурки. 
 
За записвания:
0885 299 977', '2026-12-13T15:00:00+00:00'::timestamptz, '2026-12-13T16:30:00+00:00'::timestamptz, 1500, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796727197/sweethouse/events/fpbgjfecczfgu5nffvxd.jpg', 'sweethouse/events/fpbgjfecczfgu5nffvxd', 12, true, '2026-12-08T10:55:50.692186+00:00'::timestamptz, '2026-12-08T10:55:50.692186+00:00'::timestamptz);

insert into public.gallery_images (
  id, url, public_id, alt, sort_order, is_visible, created_at, updated_at
) values
  ('8c9a00a5-4a05-4312-b799-bbcf0229655d'::uuid, '/images/torta-zaiche.webp', null, 'Торта със зайче от фондан, розова панделка и балончета', 10, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T12:30:54.128243+00:00'::timestamptz),
  ('e0ccaf6a-93c2-49a4-a9a7-66c7f337b5ea'::uuid, '/images/torta-mini-maus.webp', null, 'Розова детска торта с Мини Маус и пеперуди', 20, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T12:30:54.128243+00:00'::timestamptz),
  ('5d630ea2-8db4-4893-bd69-b278e6fc535f'::uuid, '/images/koledna-torta-kutiya.webp', null, 'Коледна торта в прозрачна кутия с червена сатенена панделка', 30, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T12:30:54.128243+00:00'::timestamptz),
  ('01527812-a642-465c-8f97-5adf0a6adc65'::uuid, '/images/torta-vlakche.webp', null, 'Детска торта във формата на влакче', 50, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T12:30:54.128243+00:00'::timestamptz),
  ('90510a7f-db85-41e1-9b54-058f804e4604'::uuid, '/images/koledna-torta-dyado-koleda.webp', null, 'Коледна торта с Дядо Коледа от крем', 70, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T12:30:54.128243+00:00'::timestamptz),
  ('a761e2e0-f8f2-4584-9c8f-ad840a54ce5c'::uuid, '/images/torta-ot-skapoto.webp', null, 'Бяла торта с кремова декорация', 80, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T12:30:54.128243+00:00'::timestamptz);

insert into public.highlights (
  id, title, description, image_url, image_public_id, link_url, link_label,
  price_cents, starts_on, ends_on, sort_order, is_visible, created_at, updated_at
) values
  ('3fb4dc16-d8b4-4948-9baa-404547a7c0e2'::uuid, 'Коледна кутия с бисквити', 'Кутията съдържа следните бисквити:

портокалови-2 бр; 
джинджифилова-4 бр; 
напукани-2 бр; 
меденки-2 бр; 
ореховки-2 бр ; 
линцери-2 бр.', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797059705/sweethouse/highlights/c2yc55223dcw6vemkxnl.jpg', 'sweethouse/highlights/c2yc55223dcw6vemkxnl', null, null, 1500, null, '2026-12-31'::date, 0, true, '2026-12-12T07:15:44.410297+00:00'::timestamptz, '2026-12-15T07:58:06.528456+00:00'::timestamptz),
  ('83b586d2-fc6a-4658-ba44-3356f4e042c7'::uuid, 'Коледни торти', 'Бенто торта с коледна декорация. Можем да направим такава и по ваш дизайн. Опакована във висока прозрачна кутия, за да бъде подходящо допълнение към бутилка вино или шампанско.', '/images/koledna-torta-dyado-koleda.webp', null, '/torti-po-poruchka#zayavka', 'Виж', 2700, null, '2026-12-31'::date, 10, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T07:59:44.202684+00:00'::timestamptz),
  ('7fe75732-4683-4013-a74f-5d4f20cf7302'::uuid, 'Коледни бисквитки с пожелание', 'Изберете текст, ние ще го направим - декорация, надпис, тематични дизайни в различен размер.', '/images/koledni-medenki.webp', null, null, null, 290, null, '2026-12-31'::date, 20, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:00:59.994353+00:00'::timestamptz),
  ('a33684ea-0752-48ba-b258-ed6c615b0e70'::uuid, 'Коледно шоколаово руло', 'Шоколадово руло с криспи шоколадови топчета, поръсено с какао и украсено с коледни мотиви.', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797062690/sweethouse/highlights/ewmox8io0kk3ttsmft0s.jpg', 'sweethouse/highlights/ewmox8io0kk3ttsmft0s', null, null, 1400, null, '2026-12-31'::date, 30, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:07:05.825221+00:00'::timestamptz),
  ('47d7da2b-0022-4e3b-8a40-801545c9df4e'::uuid, 'Коледни десерти на клечка', 'кексова смес с крем, оформена като сладолед, залята с течен шоколад', '/images/koledni-sladoledki.webp', null, null, null, null, null, null, 40, false, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:15:25.32256+00:00'::timestamptz);

insert into public.cake_occasions (
  id, title, description, image_url, image_public_id, sort_order, is_visible, created_at, updated_at
) values
  ('28b1320b-b760-4693-98c7-68575488bd5d'::uuid, 'Рожден ден', 'С името, годините и вкуса, който рожденикът обича.', '/images/torta-ot-skapoto.webp', null, 10, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-10T23:48:46.087826+00:00'::timestamptz),
  ('1d5b877c-8c89-4455-8fd0-ed57b3247378'::uuid, 'Детски празник', 'Любим герой, влакче или зайче – кажи ни темата.', '/images/torta-mini-maus.webp', null, 20, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-10T23:48:46.087826+00:00'::timestamptz),
  ('e5a423c8-c83d-4935-93a2-a007e650de8b'::uuid, 'Специален повод', 'Посрещане на бебе, годишнина или празник у дома.', '/images/torta-zaiche.webp', null, 30, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-10T23:48:46.087826+00:00'::timestamptz),
  ('cae87291-24f1-43a1-b111-5057cbe1f898'::uuid, 'Бенто торта', 'Малка бутикова торта – за подарък или просто така.', '/images/torta-byala.webp', null, 40, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-10T23:48:46.087826+00:00'::timestamptz);

insert into public.cake_flavors (
  id, name, description, image_url, image_public_id, sort_order, is_visible, created_at, updated_at
) values
  ('badc0f26-ac4e-4ce1-9790-91e8c46174ce'::uuid, 'Шоко криспи', 'какаов блат, крем с течен шоколад и криспи шоколадови топчета', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236128/sweethouse/cakes/ml07cnsrrfmctb11koz7.jpg', 'sweethouse/cakes/ml07cnsrrfmctb11koz7', 10, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:16:46.621343+00:00'::timestamptz),
  ('92810c69-c6c4-47e2-bcea-bfd7e0a65bdf'::uuid, 'Морковена торта', 'морковен блат с портокалови корички, крем от крем сирене', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236303/sweethouse/cakes/uiyslpjxr1ieh3dyoxos.jpg', 'sweethouse/cakes/uiyslpjxr1ieh3dyoxos', 20, true, '2026-12-12T08:11:14.777598+00:00'::timestamptz, '2026-12-15T08:17:17.807573+00:00'::timestamptz),
  ('034d0a14-34a1-4eb5-9c78-dd8274ace235'::uuid, 'Фереро', 'класически шоколадов вкус с лешници', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236177/sweethouse/cakes/lxhqpmishjiqp6kgtq2t.jpg', 'sweethouse/cakes/lxhqpmishjiqp6kgtq2t', 30, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:17:34.113033+00:00'::timestamptz),
  ('75bb6d99-4764-476e-8463-7827d6d81ede'::uuid, 'Червено в кадифе', 'ванилов, червен блат, кремообразен сметанов крем', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236548/sweethouse/cakes/zgcqcinsgwc7fdhgkmzf.jpg', 'sweethouse/cakes/zgcqcinsgwc7fdhgkmzf', 40, true, '2026-12-12T08:13:27.652261+00:00'::timestamptz, '2026-12-15T08:17:58.146199+00:00'::timestamptz),
  ('2ab5d49c-530e-4b1d-a054-8507d1dfbe92'::uuid, 'Малинова симфония', 'ванилови блатове, чийзи платка, балансиращ вкуса крем от крем сирене и сладко от малини и ягоди', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236186/sweethouse/cakes/kenknhheaayavs8stsig.jpg', 'sweethouse/cakes/kenknhheaayavs8stsig', 50, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:18:54.452753+00:00'::timestamptz),
  ('18ac16ab-b117-4c4e-9004-401a386b4004'::uuid, 'Спаначена торта', 'спаначени блатове, сметанов крем, сладко от боровинки', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236275/sweethouse/cakes/ozh06qyfabmmg652q1os.jpg', 'sweethouse/cakes/ozh06qyfabmmg652q1os', 60, true, '2026-12-12T08:10:53.348284+00:00'::timestamptz, '2026-12-15T08:19:11.59293+00:00'::timestamptz),
  ('e75b565c-6d3d-4654-8748-9bb8c4931482'::uuid, 'Black Forest', 'класическа рецепта с кафени блатове, домашен сметанов крем, черешов ликьор и сладко от вишни', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236195/sweethouse/cakes/xgkblfjl7lhfmdjpsuco.jpg', 'sweethouse/cakes/xgkblfjl7lhfmdjpsuco', 70, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:19:56.895793+00:00'::timestamptz),
  ('7485558d-ddb6-47eb-a75a-2c89acaf485b'::uuid, 'Спекулос', 'Авторска торта с какаов блат, хрупкава платка от шоколад, маскарпоне крем и солен карамел между платовете', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236207/sweethouse/cakes/ciim2acsjtse9gryiymm.jpg', 'sweethouse/cakes/ciim2acsjtse9gryiymm', 80, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:20:47.760204+00:00'::timestamptz),
  ('030c0383-34d4-4617-ab0e-11e2d84f6168'::uuid, 'Шамфъстък и малина', 'ванилови блатове, сладко от малини, съвършен крем от маскарпоне и шамфъстък крем', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236168/sweethouse/cakes/snf5thbzfv8fic1xsy6g.jpg', 'sweethouse/cakes/snf5thbzfv8fic1xsy6g', 90, true, '2026-12-10T23:48:46.087826+00:00'::timestamptz, '2026-12-15T08:21:14.730024+00:00'::timestamptz),
  ('71d373cb-5d26-4c0c-a899-51bff69b718e'::uuid, 'Сникърс', 'шоколадови блатове, фъстъци, карамел', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236352/sweethouse/cakes/idrclhmqccfnliex7zyh.jpg', 'sweethouse/cakes/idrclhmqccfnliex7zyh', 100, true, '2026-12-12T08:11:21.022936+00:00'::timestamptz, '2026-12-15T08:21:48.934819+00:00'::timestamptz),
  ('7e8f5172-3707-4765-ba3b-700c711cabcb'::uuid, 'Еклерова', 'какаови блатове, еклери, пухкав сметанов крем', 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1797236528/sweethouse/cakes/qfvmzl7jy6sfqegmupmk.jpg', 'sweethouse/cakes/qfvmzl7jy6sfqegmupmk', 110, true, '2026-12-12T08:12:07.098822+00:00'::timestamptz, '2026-12-15T08:22:19.677728+00:00'::timestamptz),
  ('5b8c2f9f-f502-44cc-a418-9c9ce7b6b7ea'::uuid, 'Бананова с карамел', null, null, null, 120, false, '2026-12-12T08:13:19.912667+00:00'::timestamptz, '2026-12-14T08:24:05.920441+00:00'::timestamptz),
  ('54990523-c472-4103-ad7e-7af6136dc61c'::uuid, 'Сметанова', null, null, null, 130, false, '2026-12-12T08:13:33.247495+00:00'::timestamptz, '2026-12-14T08:24:05.927352+00:00'::timestamptz),
  ('c4a5ab98-b226-4373-b4fb-d953efb396b9'::uuid, 'Рафаело', null, null, null, 140, false, '2026-12-12T08:13:37.681831+00:00'::timestamptz, '2026-12-14T08:24:05.942951+00:00'::timestamptz);

insert into public.faqs (
  id, question, answer, sort_order, is_visible, created_at, updated_at
) values
  ('8c895855-0052-49a9-91ad-cfec74556d40'::uuid, 'Къде се намирате?', 'На ул. „Търговска“ 78 в град Стамболийски. Между градовете Пловдив и Пазарджик. На 10 минути от магистралата и на 5 минути от Еко парк Стамболийски', 10, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-12T08:19:23.332863+00:00'::timestamptz),
  ('89a66c0b-354d-4c8f-87e1-44cd0f738b77'::uuid, 'Има ли къде да паркирам?', 'Да. Пред сладкарницата има безплатни места на улицата, а наблизо има и платен паркинг.', 20, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-12T08:20:37.85489+00:00'::timestamptz),
  ('9e1e00dd-ac6f-4502-b572-7dcd37cc4808'::uuid, 'Какво е работното ви време?', 'Всеки ден, от понеделник до неделя, от 08:00 до 20:00.', 30, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-12T08:21:19.666423+00:00'::timestamptz),
  ('e54c5745-fdcd-49a9-a811-b8e9c3942220'::uuid, 'Правите ли детски рождени дни и работилници?', 'Да. Организираме детски работилници, рождени дни и тематични събития. Изпрати запитване от страницата „Събития“ или ни се обади на 0885 299 977.', 40, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-05T12:30:54.128243+00:00'::timestamptz),
  ('30fb27a0-5a5e-46fd-bea9-3351a443c9fd'::uuid, 'Плаща ли се онлайн?', 'Да. Може да платите чрез банков превод след потвърждение от нас за поръчката.', 50, true, '2026-12-05T12:30:54.128243+00:00'::timestamptz, '2026-12-12T08:22:25.401624+00:00'::timestamptz),
  ('42af4278-8413-4452-8ee7-ce7053242d7b'::uuid, 'Може ли да платя с карта на място?', 'Да. Имаме Пос терминал.', 60, true, '2026-12-12T08:23:04.316685+00:00'::timestamptz, '2026-12-12T08:23:04.316685+00:00'::timestamptz);

commit;
