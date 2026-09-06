-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — the fixed specification, and item enquiries
--
-- Two changes:
--
--   1. The specification becomes five typed columns on both item tables, and
--      the free-form `spec` jsonb goes, along with `tradition` and `note`.
--      A shop's spec sheet is a form, not a list: the jsonb version grew to
--      seventy-nine distinct labels across thirty-five pieces, so no two
--      pieces had the same shape, "Stone" and "Stones" and "Gems" all meant
--      the same thing, and none of it could be sorted, filtered or compared.
--      Every piece now answers the same five questions.
--
--   2. `item_enquiries` records the Request Details form.
--
-- The two tables are written out in full rather than looped over in a DO
-- block. The loop was shorter and its dynamic SQL could not be checked until
-- it ran — which, for a file whose whole job is to run once against a live
-- catalogue, is the wrong trade. Everything here is plain static SQL.
--
-- DESTRUCTIVE: dropping spec/tradition/note discards that text. Everything
-- the site shows is rebuilt from src/data/jewelleryCatalogue.js by
-- `npm run seed:jewellery`, so re-seeding after this restores a complete
-- catalogue — but if anything was edited only in the dashboard, copy it out
-- first.
--
-- Applied for you by `npm run seed:jewellery` when SUPABASE_DB_URL is set;
-- otherwise paste it into the SQL editor once.
--
-- Safe to re-run: every statement is guarded.
-- ═══════════════════════════════════════════════════════════════════════

-- ── 1. the five-field specification ───────────────────────────────────
--
--   metal_type      'Gold', 'Platinum', 'Silver'. What the piece is made of,
--                   before any question of purity.
--
--   gold_quality    '22kt', '18kt', or '—' where there is no gold to grade.
--                   The dash is deliberate: a platinum ring has no karatage,
--                   and printing that keeps every piece on the same five-row
--                   form rather than giving two pieces two different shapes.
--
--   gross_weight_g  The piece as it leaves the bench, stones included.
--
--   net_weight_g    The metal alone, stones deducted. Equal to gross on a
--                   piece that carries none — which is why both are stored
--                   rather than one being inferred from the other.
--
--   stones          'Polkies And Pearls', 'Diamonds', 'None'.

alter table public.jewellery_items
  add column if not exists metal_type     text,
  add column if not exists gold_quality   text,
  add column if not exists gross_weight_g numeric(8,2),
  add column if not exists net_weight_g   numeric(8,2),
  add column if not exists stones         text;

alter table public.jewellery_items
  drop column if exists spec,
  drop column if exists tradition,
  drop column if exists note;

alter table public.wedding_jewellery_items
  add column if not exists metal_type     text,
  add column if not exists gold_quality   text,
  add column if not exists gross_weight_g numeric(8,2),
  add column if not exists net_weight_g   numeric(8,2),
  add column if not exists stones         text;

alter table public.wedding_jewellery_items
  drop column if exists spec,
  drop column if exists tradition,
  drop column if exists note;

-- ── 2. enquiries from the Request Details form ────────────────────────
create table if not exists public.item_enquiries (
  id            uuid primary key default gen_random_uuid(),

  -- The piece asked about. Text rather than a foreign key on purpose: an
  -- enquiry records what someone asked at a moment in time, and it must
  -- survive the piece being withdrawn from the catalogue.
  item_code     text not null,
  item_title    text not null,

  enquiry_type  text not null,

  -- How they asked to be reached, and the details for it.
  contact_via   text not null check (contact_via in ('call','whatsapp','email')),
  name          text not null,
  phone         text,
  email         text,
  message       text,

  -- Set by staff as the enquiry is worked, never by the browser.
  status        text not null default 'new'
                check (status in ('new','contacted','closed')),

  created_at    timestamptz not null default now()
);

-- The salon works the new ones oldest-last, and looks up the rest by piece.
create index if not exists item_enquiries_new_idx
  on public.item_enquiries (created_at desc) where status = 'new';

create index if not exists item_enquiries_item_idx
  on public.item_enquiries (item_code);

-- ── Row level security ────────────────────────────────────────────────
-- Enquiries are the opposite of the catalogue: the browser may write one and
-- may never read one. There is no select policy at all, so an anon key that
-- leaks cannot be turned into a list of customers' names and phone numbers.
-- Writes arrive through /api/enquiries with the service role key, which
-- bypasses RLS; the insert policy below is not what the site relies on, it
-- is the floor that stops anon doing anything else.
alter table public.item_enquiries enable row level security;

drop policy if exists "anyone may lodge an enquiry" on public.item_enquiries;
create policy "anyone may lodge an enquiry"
  on public.item_enquiries
  for insert
  to anon, authenticated
  with check (true);
