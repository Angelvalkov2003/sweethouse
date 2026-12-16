-- Idempotent: „Нашите десерти“ catalog. Safe on a live DB.
-- Paste in the Supabase SQL Editor, then run.

create table if not exists public.desserts (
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

create index if not exists desserts_sort_idx on public.desserts (sort_order) where is_visible;

drop trigger if exists desserts_updated_at on public.desserts;
create trigger desserts_updated_at before update on public.desserts
  for each row execute function public.set_updated_at();

alter table public.desserts enable row level security;

drop policy if exists "Публично четене на видимите десерти" on public.desserts;
create policy "Публично четене на видимите десерти" on public.desserts
  for select to anon, authenticated using (is_visible);

grant select on public.desserts to anon, authenticated;
grant all on public.desserts to service_role;

notify pgrst, 'reload schema';
