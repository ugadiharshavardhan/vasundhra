-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — Achievements Table
--
-- 1. public.achievements: House milestones, honours, and generational credentials
--
-- Applied by migration runners when SUPABASE_DB_URL is set, or run
-- directly in the Supabase SQL Editor.
-- Safe to re-run: every statement is guarded and idempotent.
-- ═══════════════════════════════════════════════════════════════════════

create table if not exists public.achievements (
  id          uuid primary key default gen_random_uuid(),
  title       text not null unique,
  subtitle    text not null,
  highlight   text not null,
  description text not null,
  body        text,
  image       text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.achievements enable row level security;

-- Public read access for active achievements
do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'achievements' and policyname = 'achievements_public_read'
  ) then
    create policy "achievements_public_read"
      on public.achievements
      for select
      using (is_active = true);
  end if;
end $$;

-- Seed the house's four honours, from its brochure, in the order earned
insert into public.achievements (title, subtitle, highlight, description, image, sort_order, is_active)
values
  (
    'First Woman Entrepreneur in the South of India to initiate a Jewellery Business',
    'A Pioneering First',
    '1997',
    'A step of courage in the formerly male-dominated industry, Ms. Vasundhara Kasaraneni has become a beacon to many aspirational entrepreneurs since her initiation.',
    '/Vasundhara4977.webp',
    1,
    true
  ),
  (
    'The Woman Entrepreneur of the Year Title',
    'Industry Recognition',
    '2016',
    'A special jury recognition powered by Telangana & AP Retail Jewellers Association.',
    '/photos/Vasundhara1544 1 1.jpg',
    2,
    true
  ),
  (
    'Best Designer Jewellery Award',
    'Design Excellence',
    '2019',
    'A prestigious recognition earned from the Merit Awards and Market Research.',
    '/photos/web/full/VD_12.03.25_97267.webp',
    3,
    true
  ),
  (
    'India''s Coolest Store Award',
    'Store Experience',
    '2022',
    'Backed by the renowned HRD, Antwerp and the Couture Show 2022.',
    '/branches/hyderabad.jpg',
    4,
    true
  )
on conflict (title) do update
set
  subtitle = excluded.subtitle,
  highlight = excluded.highlight,
  description = excluded.description,
  image = excluded.image,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active,
  updated_at = now();
