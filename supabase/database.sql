-- =====================================================================
-- Sweet House – Розовата къща · схема на базата
--
-- ВНИМАНИЕ: този файл изтрива всички данни на сайта и създава базата наново.
--
-- Пуска се целият в Supabase → SQL Editor. Това е единственият SQL файл
-- на проекта: всяка промяна по схемата се прави тук (без migrations).
-- Не пипа системните схеми на Supabase (auth, storage и др.).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Изтриване на старата база на сайта
-- ---------------------------------------------------------------------
drop table if exists public.admin_login_attempts cascade;
drop table if exists public.highlights cascade;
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
  public.events, public.gallery_images, public.highlights, public.cake_occasions, public.cake_flavors,
  public.faqs to anon, authenticated;
-- orders и admin_login_attempts: без никакви права за anon / authenticated.

-- ---------------------------------------------------------------------
-- 6. Начални данни
--    Стойностите са предположения – сменят се от админ панела.
-- ---------------------------------------------------------------------
insert into public.site_settings (
  id, phone, email, address, maps_url, opening_hours, instagram_url, facebook_url, tiktok_url,
  parking_note, promo_text, promo_sticker, promo_enabled,
  min_lead_days, custom_cake_lead_days, orders_enabled, cakes_intro, cakes_tips
) values (
  1,
  '0885 299 977',
  'office.sweethouse@gmail.com',
  'гр. Стамболийски, ул. „Търговска“ 78',
  null,
  '[
    {"day": 1, "open": "08:00", "close": "20:00", "closed": false},
    {"day": 2, "open": "08:00", "close": "20:00", "closed": false},
    {"day": 3, "open": "08:00", "close": "20:00", "closed": false},
    {"day": 4, "open": "08:00", "close": "20:00", "closed": false},
    {"day": 5, "open": "08:00", "close": "20:00", "closed": false},
    {"day": 6, "open": "08:00", "close": "20:00", "closed": false},
    {"day": 7, "open": "08:00", "close": "20:00", "closed": false}
  ]'::jsonb,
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
  'Кажи ни повода, а тортата е наша грижа. Правим я на място, с подбрани продукти – от идеята до последната перла.',
  array[
    'Цената уточняваме по телефона, когато знаем размера и декорацията.',
    'Снимка за вдъхновение помага много – дори да е от телефона.',
    'Заявката е потвърдена, след като ти се обадим.'
  ]
);

insert into public.categories (name, slug, description, image_url, sort_order) values
  ('Торти по поръчка',   'torti-po-poruchka', 'За рожден ден, детски празник и специален повод.', '/images/torta-mini-maus.webp', 10),
  ('Бенто торти',        'bento-torti',       'Малки бутикови торти – за повод, за подарък или просто така.', '/images/torta-byala.webp', 20),
  ('Десерти',            'deserti',           'Авторски десерти, приготвени на място.', '/images/lyubovni.webp', 30),
  ('Сладкиши',           'sladkishi',         null, '/images/tarteleti.webp', 40),
  ('Кафе',               'kafe',              null, null, 50),
  ('Bubble tea',         'bubble-tea',        null, null, 60),
  ('Освежаващи напитки', 'napitki',           null, null, 70);

-- Примерни продукти (is_sample = true): редактирай ги или ги изтрий от админа.
-- Примерни цени и снимки (в Cloudinary, sweethouse/products): тортите, бенто тортата, тарталетите и кейк попсовете са
-- снимки на сладкарницата, останалите са свободни снимки от Unsplash. Сменят се от админа (тогава is_sample става false).
insert into public.products (category_id, name, slug, description, price_cents, image_url, unit, is_sample, is_orderable, sort_order)
select c.id, p.name, p.slug, p.description, p.price_cents, p.image_url, p.unit, true, p.orderable, p.sort_order
from (values
  ('torti-po-poruchka', 'Торта за рожден ден',       'torta-za-rozhden-den',     'Примерен продукт – смени описанието и цената.', 'кг',     false, 10, 3200, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496186/sweethouse/products/torta-za-rozhden-den.webp'),
  ('torti-po-poruchka', 'Торта за детски празник',   'torta-za-detski-praznik',  'Примерен продукт – смени описанието и цената.', 'кг',     false, 20, 3500, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496186/sweethouse/products/torta-za-detski-praznik.webp'),
  ('torti-po-poruchka', 'Торта за специален повод',  'torta-za-specialen-povod', 'Примерен продукт – смени описанието и цената.', 'кг',     false, 30, 3800, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496187/sweethouse/products/torta-za-specialen-povod.webp'),
  ('bento-torti',       'Бенто торта',               'bento-torta',              'Примерен продукт – смени описанието и цената.', 'бр.',    true,  10, 1800, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496187/sweethouse/products/bento-torta.webp'),
  ('bento-torti',       'Бенто торта с надпис',      'bento-torta-s-nadpis',     'Примерен продукт – смени описанието и цената.', 'бр.',    true,  20, 2100, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496190/sweethouse/products/bento-torta-s-nadpis.jpg'),
  ('deserti',           'Авторски десерт',           'avtorski-desert',          'Примерен продукт – смени описанието и цената.', 'парче',  true,  20, 550, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496191/sweethouse/products/avtorski-desert.webp'),
  ('deserti',           'Чийзкейк',                  'chiizkeik',                'Примерен продукт – смени описанието и цената.', 'парче',  true,  30, 490, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496192/sweethouse/products/chiizkeik.jpg'),
  ('sladkishi',         'Тарталети',                 'tarteleti',                'Примерен продукт – смени описанието и цената.', 'бр.',    true,  10, 280, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496193/sweethouse/products/tarteleti.webp'),
  ('sladkishi',         'Сладкиш на деня',           'sladkish-na-deniya',       'Примерен продукт – смени описанието и цената.', 'парче',  true,  20, 390, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496194/sweethouse/products/sladkish-na-deniya.jpg'),
  ('kafe',              'Еспресо',                   'espreso',                  'Примерен продукт – смени описанието и цената.', 'чаша',   false, 10, 180, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496195/sweethouse/products/espreso.jpg'),
  ('kafe',              'Капучино',                  'kapuchino',                'Примерен продукт – смени описанието и цената.', 'чаша',   false, 20, 290, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496196/sweethouse/products/kapuchino.jpg'),
  ('bubble-tea',        'Bubble tea класически',     'bubble-tea-klasicheski',   'Примерен продукт – смени описанието и цената.', 'чаша',   false, 10, 450, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496197/sweethouse/products/bubble-tea-klasicheski.jpg'),
  ('bubble-tea',        'Bubble tea плодов',         'bubble-tea-plodov',        'Примерен продукт – смени описанието и цената.', 'чаша',   false, 20, 490, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496198/sweethouse/products/bubble-tea-plodov.jpg'),
  ('napitki',           'Лимонада',                  'limonada',                 'Примерен продукт – смени описанието и цената.', 'чаша',   false, 10, 390, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496199/sweethouse/products/limonada.jpg'),
  ('napitki',           'Студена напитка',           'studena-napitka',          'Примерен продукт – смени описанието и цената.', 'чаша',   false, 20, 350, 'https://res.cloudinary.com/dx3ynnumm/image/upload/v1796496200/sweethouse/products/studena-napitka.jpg')
) as p(category_slug, name, slug, description, unit, orderable, sort_order, price_cents, image_url)
join public.categories c on c.slug = p.category_slug;

-- „Поръчай за вкъщи“ на началната страница
update public.products set is_featured = true where slug in ('bento-torta', 'avtorski-desert', 'tarteleti');

-- „За какъв повод?“ на страница „Торти по поръчка“
insert into public.cake_occasions (title, description, image_url, sort_order) values
  ('Рожден ден',      'С името, годините и вкуса, който рожденикът обича.',   '/images/torta-ot-skapoto.webp', 10),
  ('Детски празник',  'Любим герой, влакче или зайче – кажи ни темата.',      '/images/torta-mini-maus.webp',  20),
  ('Специален повод', 'Посрещане на бебе, годишнина или празник у дома.',     '/images/torta-zaiche.webp',     30),
  ('Бенто торта',     'Малка бутикова торта – за подарък или просто така.',   '/images/torta-byala.webp',      40);

-- Вкусовете (cake_flavors) се въвеждат от админа: „Торти“ → „Вкусове“.

-- Галерия: реалните снимки на сладкарницата (в public/images)
insert into public.gallery_images (url, alt, sort_order) values
  ('/images/torta-zaiche.webp',               'Торта със зайче от фондан, розова панделка и балончета', 10),
  ('/images/torta-mini-maus.webp',            'Розова детска торта с Мини Маус и пеперуди', 20),
  ('/images/koledna-torta-kutiya.webp',       'Коледна торта в прозрачна кутия с червена сатенена панделка', 30),
  ('/images/tarteleti.webp',                  'Тарталети с крем, ягоди, малини и боровинки', 40),
  ('/images/torta-vlakche.webp',              'Детска торта във формата на влакче', 50),
  ('/images/lyubovni.webp',                   'Розови кейк попс в кутия с панделка', 60),
  ('/images/koledna-torta-dyado-koleda.webp', 'Коледна торта с Дядо Коледа от крем', 70),
  ('/images/torta-ot-skapoto.webp',           'Бяла торта с кремова декорация', 80),
  ('/images/koledni-sladoledki.webp',         'Коледни десерти на клечка в бяла кутия', 90),
  ('/images/koledni-medenki.webp',            'Коледни меденки с картинки', 100);

-- Акценти: коледните изделия от снимките на сладкарницата. Сменят се от админа („Акценти“).
insert into public.highlights (title, image_url, link_url, link_label, sort_order) values
  ('Коледни торти',             '/images/koledna-torta-dyado-koleda.webp', '/torti-po-poruchka#zayavka', 'Виж', 10),
  ('Коледни меденки',           '/images/koledni-medenki.webp',            null,                         null,            20),
  ('Коледна елха',              '/images/koledna-elha.webp',               null,                         null,            30),
  ('Коледни десерти на клечка', '/images/koledni-sladoledki.webp',         null,                         null,            40);

insert into public.faqs (question, answer, sort_order) values
  ('Къде се намирате?',
   'На ул. „Търговска“ 78 в Стамболийски – на 5 минути от Еко парк Стамболийски. Удобно е и ако идваш от Пловдив или Пазарджик.', 10),
  ('Има ли къде да паркирам?',
   'Да. Пред сладкарницата има безплатни места на улицата, а наблизо има и платен паркинг.', 20),
  ('Кога сте отворени?',
   'Всеки ден, от понеделник до неделя, от 08:00 до 20:00.', 30),
  ('Правите ли детски рождени дни и работилници?',
   'Да. Организираме детски работилници, рождени дни и тематични събития. Изпрати запитване от страницата „Събития“ или ни се обади на 0885 299 977.', 40),
  ('Плаща ли се онлайн?',
   'Не. Онлайн изпращаш само заявка. Заявката е потвърдена, след като ти се обадим и уточним детайлите.', 50);

commit;
