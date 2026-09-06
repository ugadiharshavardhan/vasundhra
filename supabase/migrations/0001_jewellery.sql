-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — the jewellery catalogue
--
-- Two tables, because the house sells under two headings:
--
--   jewellery_items          Occasion · Daily · Baby · Cocktail
--   wedding_jewellery_items  Bride · Groom · Engagement
--
-- They are deliberately the same shape. A single table with a fifth
-- "wedding" category would have been fewer lines here and a worse fit for
-- how the shop actually talks about itself, and the two are read together
-- by src/lib/jewellery.js anyway.
--
-- Applied for you by `npm run seed:jewellery` when SUPABASE_DB_URL is set;
-- otherwise paste it into the Supabase SQL editor once (Dashboard → SQL
-- Editor → New query) and run the seed after.
--
-- Safe to re-run: every statement is guarded.
--
-- No `create extension pgcrypto` here. gen_random_uuid() has been core
-- Postgres since 13, so asking for the extension buys nothing and adds a
-- statement that needs a privilege the connecting role may not have.
-- ═══════════════════════════════════════════════════════════════════════

-- ── Occasion, Daily, Baby, Cocktail ───────────────────────────────────
create table if not exists public.jewellery_items (
  id            uuid primary key default gen_random_uuid(),

  -- The house product code. Unique, and what the seeder upserts on, so
  -- re-seeding corrects a row instead of duplicating it.
  code          text not null unique,

  -- Position in the archival sketchbook, '01' … '35'. Text rather than an
  -- integer because the book prints it with its leading zero.
  plate_no      text not null,

  category      text not null
                check (category in ('occasion','daily','baby','cocktail')),

  title         text not null,

  -- The craft tradition, set in the accent colour on the right leaf:
  -- Temple gold, Kundan and polki, Modern brilliant, and so on.
  tradition     text not null,

  -- One sentence. The right leaf of the book is a fixed sheet of paper and
  -- anything longer pushes the record off the bottom of it.
  note          text not null,

  -- Alt text for the plate photograph. not null on purpose: a piece with no
  -- description is a piece a screen reader cannot report.
  alt           text not null,

  -- Slug of the file in public/photos/web/{thumb,full}/<image>.webp
  image         text not null,

  -- [["Stone","Uncut, flat back"], ["Metal","22 carat"], …]
  spec          jsonb not null default '[]'::jsonb,

  price_inr     numeric(12,2),
  sort_order    integer not null default 0,
  is_active     boolean not null default true,

  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- ── Bride, Groom, Engagement ──────────────────────────────────────────
create table if not exists public.wedding_jewellery_items (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,
  plate_no      text not null,

  category      text not null
                check (category in ('bride','groom','engagement')),

  title         text not null,
  tradition     text not null,
  note          text not null,
  alt           text not null,
  image         text not null,
  spec          jsonb not null default '[]'::jsonb,

  price_inr     numeric(12,2),
  sort_order    integer not null default 0,
  is_active     boolean not null default true,

  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- The book asks for every active piece in plate order and nothing else, so
-- that is the one index each table needs.
create index if not exists jewellery_items_order_idx
  on public.jewellery_items (sort_order) where is_active;

create index if not exists jewellery_items_category_idx
  on public.jewellery_items (category) where is_active;

create index if not exists wedding_items_order_idx
  on public.wedding_jewellery_items (sort_order) where is_active;

create index if not exists wedding_items_category_idx
  on public.wedding_jewellery_items (category) where is_active;

-- ── updated_at ────────────────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists jewellery_items_touch on public.jewellery_items;
create trigger jewellery_items_touch
  before update on public.jewellery_items
  for each row execute function public.touch_updated_at();

drop trigger if exists wedding_items_touch on public.wedding_jewellery_items;
create trigger wedding_items_touch
  before update on public.wedding_jewellery_items
  for each row execute function public.touch_updated_at();

-- ── Row level security ────────────────────────────────────────────────
-- The catalogue is a shop window: anyone may read a piece that is on sale,
-- and nobody may write one. The seeder uses the service role key, which
-- bypasses RLS entirely, so no insert or update policy is needed here —
-- adding one would be handing the browser a way to edit the catalogue.
alter table public.jewellery_items         enable row level security;
alter table public.wedding_jewellery_items enable row level security;

drop policy if exists "jewellery_items are publicly readable"
  on public.jewellery_items;
create policy "jewellery_items are publicly readable"
  on public.jewellery_items
  for select
  to anon, authenticated
  using (is_active);

drop policy if exists "wedding_jewellery_items are publicly readable"
  on public.wedding_jewellery_items;
create policy "wedding_jewellery_items are publicly readable"
  on public.wedding_jewellery_items
  for select
  to anon, authenticated
  using (is_active);
