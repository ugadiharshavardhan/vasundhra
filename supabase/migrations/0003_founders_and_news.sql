-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — Founders & News Tables
--
-- 1. public.founders: Executive leadership and directors of the house
-- 2. public.news: Atelier dispatches, heritage exhibitions, and announcements
--
-- Applied by `npm run seed:jewellery` / seed scripts when SUPABASE_DB_URL is set,
-- or run directly in the Supabase SQL Editor.
-- Safe to re-run: every statement is guarded and idempotent.
-- ═══════════════════════════════════════════════════════════════════════

-- ── 1. Founders Table ──────────────────────────────────────────────────
create table if not exists public.founders (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  rank        text not null default 'Executive Director',
  role        text not null,
  body        text not null,
  image       text,
  alt         text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.founders enable row level security;

-- Public read access for active founders roster
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'founders' and policyname = 'founders_public_read'
  ) then
    create policy "founders_public_read"
      on public.founders
      for select
      using (true);
  end if;
end $$;

-- Seed founders
insert into public.founders (name, rank, role, body, sort_order)
values
  (
    'Mr. Anil Kumar Kasaraneni',
    'Executive Director',
    'Co-Director',
    'Mr. Anil Kumar provides strategic oversight and institutional strength to the business, serving as a foundational pillar behind the brand''s sustainable commercial expansion.',
    1
  ),
  (
    'Ms. Ayushi Kasaraneni',
    'Executive Director',
    'Director of Sales & Marketing',
    'Representing the dynamic second generation of leadership, Ayushi drives brand strategy, consumer experience, and digital transformation, connecting the house''s heritage with contemporary communication and customer experience.',
    2
  ),
  (
    'Mr. Ashish Kasaraneni',
    'Executive Director',
    'Director of Operations',
    'Ashish oversees operational networks, supply chain infrastructure, and inventory frameworks that support a seamless experience across the house.',
    3
  ),
  (
    'Ms. Neha Anumolu',
    'Executive Director',
    'Director of Design & Production',
    'Working closely with master artisans, Neha translates design concepts into finely crafted jewellery, ensuring that technical production meets the house''s standards of quality and detail.',
    4
  )
on conflict (name) do update
set
  rank = excluded.rank,
  role = excluded.role,
  body = excluded.body,
  sort_order = excluded.sort_order;


-- ── 2. News Table ──────────────────────────────────────────────────────
create table if not exists public.news (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  category    text not null default 'Exhibition',
  date        date not null default current_date,
  summary     text not null,
  body        text,
  image       text,
  published   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.news enable row level security;

-- Public read access for published news
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'news' and policyname = 'news_public_read'
  ) then
    create policy "news_public_read"
      on public.news
      for select
      using (published = true);
  end if;
end $$;

-- Seed news stories
insert into public.news (slug, title, category, date, summary, published, sort_order)
values
  (
    'archival-heritage-showcase-jubilee-hills',
    'Archival Heritage Showcase: Rare Nizam-Era Polki & Emerald Suites',
    'Exhibition',
    '2026-08-20',
    'A private curation of closed-setting syndicate polki and antique Colombian emerald masterpieces exhibited at the flagship Jubilee Hills salon, commemorating three decades of artisanal goldsmithing.',
    true,
    1
  ),
  (
    'bespoke-bridal-atelier-viewings-2026',
    'The Bespoke Bridal Atelier: New Season Private Viewings in Vijayawada & Vizag',
    'Bridal Atelier',
    '2026-07-15',
    'Introducing private bridal consultations for the upcoming wedding season. Master designers work one-on-one with brides to design generational trousseau suites and reset heirloom stones.',
    true,
    2
  ),
  (
    'master-craftsman-retrospective-kundan-tradition',
    'The Living Tradition of Hand-Poured Kundan and Jadau Settings',
    'Atelier Journal',
    '2026-06-02',
    'Inside the Hyderabad workshop: how fourth-generation karigars continue the meticulous art of pure 24kt gold foil setting without synthetic adhesives, preserving techniques passed down over centuries.',
    true,
    3
  )
on conflict (slug) do update
set
  title = excluded.title,
  category = excluded.category,
  date = excluded.date,
  summary = excluded.summary,
  published = excluded.published,
  sort_order = excluded.sort_order;
