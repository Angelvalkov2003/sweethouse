-- Idempotent: delivery text, highlight prices, flavour photos. Safe on a live DB.
-- Paste in the Supabase SQL Editor, then run.

alter table public.site_settings
  add column if not exists delivery_title text not null default 'Доставки и срокове',
  add column if not exists delivery_text text;

alter table public.highlights
  add column if not exists price_cents integer check (price_cents is null or price_cents >= 0);

alter table public.cake_flavors
  add column if not exists image_url text,
  add column if not exists image_public_id text;

-- Drop the odd "Поръчай торта" label on highlights – "Виж" fits better.
update public.highlights
set link_label = 'Виж'
where link_label ilike '%поръчай торта%';

notify pgrst, 'reload schema';
