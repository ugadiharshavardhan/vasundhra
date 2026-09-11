-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — Executors Status & News Table Columns
--
-- 1. public.founders: Add `is_active` boolean column for public visibility
--    ("Appear" vs "Hidden" toggle in Admin Dashboard).
-- 2. public.news: Add `address`, `location`, `start_date`, and `end_date`
--    for exhibition venues, bridal ateliers, and date durations.
--
-- Applied in the Supabase SQL Editor or via automated seed migrations.
-- Safe to re-run: every statement is guarded with IF NOT EXISTS.
-- ═══════════════════════════════════════════════════════════════════════

-- ── 1. Founders (Executors) Visibility Column ───────────────────────────
alter table if exists public.founders
  add column if not exists is_active boolean not null default true;

-- Update existing rows to active by default
update public.founders
set is_active = true
where is_active is null;


-- ── 2. News Venue & Date Duration Columns ──────────────────────────────
alter table if exists public.news
  add column if not exists location text;

alter table if exists public.news
  add column if not exists address text;

alter table if exists public.news
  add column if not exists start_date date;

alter table if exists public.news
  add column if not exists end_date date;


-- ── 3. Seed Existing News Entries with Locations & Addresses ───────────
update public.news
set
  location = 'Jubilee Hills, Hyderabad',
  address = 'Plot No. 1202, Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033',
  start_date = '2026-08-20',
  end_date = '2026-08-25'
where slug = 'archival-heritage-showcase-jubilee-hills';

update public.news
set
  location = 'Vijayawada & Visakhapatnam',
  address = 'MG Road Salon, Vijayawada & VIP Road Salon, Visakhapatnam',
  start_date = '2026-07-15',
  end_date = '2026-07-22'
where slug = 'bespoke-bridal-atelier-viewings-2026';

update public.news
set
  location = 'Atelier Workshop, Hyderabad',
  address = 'Road No. 36, Jubilee Hills, Hyderabad',
  start_date = '2026-06-02',
  end_date = '2026-06-10'
where slug = 'master-craftsman-retrospective-kundan-tradition';
