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

-- Seed the 4 foundational achievements
insert into public.achievements (title, subtitle, highlight, description, image, sort_order, is_active)
values
  (
    'Three Decades of Haute Joaillerie',
    'Artisanal Legacy & Heritage',
    '30+ Years',
    'Over thirty years of continuous mastery in crafting bespoke syndicate polki, solitaire diamond creations, and heirloom South Indian bridal jewellery.',
    '/photos/web/full/VD_12.03.25_96696.webp',
    1,
    true
  ),
  (
    'Excellence in Heritage Jewellery Design',
    'Industry Acclaim & Innovation',
    'National Award',
    'Honoured at the National Jewellery Awards for architectural design innovation and timeless preservation of traditional closed-setting Jadau craftsmanship.',
    '/photos/web/full/VD_12.03.25_96762.webp',
    2,
    true
  ),
  (
    'Trusted by Generations of Brides',
    'Generational Trust & Lineage',
    '50,000+ Patrons',
    'Proudly adorning royal lineages, distinguished families, and over fifty thousand celebratory moments across South India and the global diaspora.',
    '/photos/web/full/VD_12.03.25_96819.webp',
    3,
    true
  ),
  (
    'Ethically Sourced & Certified Solitaires',
    'Integrity & Kimberley Compliance',
    '100% Certified',
    'Every solitaire diamond and uncut syndicate polki gem is ethically sourced, conflict-free compliant, and certified by premier international gemological laboratories.',
    '/photos/web/full/VD_12.03.25_96842.webp',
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
