-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — site settings
--
-- The house's own details, edited from the admin dashboard's Site Settings
-- section instead of being written into the code in eight places: the
-- phone, WhatsApp and email the site gives out, the social accounts in the
-- footer, and the two photographs that stand for the house — the family
-- portrait on Our Story and the veena portrait in "The house" on the home
-- page.
--
-- One row, always: `id` can only be 1, so the dashboard edits it rather
-- than adding to it, and the site reads it with a single lookup. A blank
-- field falls back on the site to the value this migration seeds.
--
-- Read by anyone (every value here is printed on the public site), written
-- only by /api/admin/settings with the service role key.
--
-- Safe to re-run: every statement is guarded.
-- ═══════════════════════════════════════════════════════════════════════

create table if not exists public.site_settings (
  id               smallint primary key default 1 check (id = 1),

  -- ── contact ──────────────────────────────────────────────────────────
  -- `phone` is written the way it should be read ("+91 98490 00000");
  -- `whatsapp` is the number wa.me wants, country code first, digits only.
  phone            text,
  whatsapp         text,
  email            text,

  -- ── social accounts — full https:// links; a blank one is not shown ──
  instagram_url    text,
  facebook_url     text,
  youtube_url      text,
  pinterest_url    text,

  -- ── the two photographs of the house ─────────────────────────────────
  -- A site path (/Vasundhara4977.webp) or a Supabase Storage URL from the
  -- dashboard's uploader.
  family_photo     text,
  family_photo_alt text,
  veena_photo      text,
  veena_photo_alt  text,

  updated_at       timestamptz not null default now()
);

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch
  before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ── Row level security ────────────────────────────────────────────────
-- Anyone may read the row; nobody may write it through the public keys.
-- The admin route uses the service role key, which bypasses RLS.
alter table public.site_settings enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'site_settings' and policyname = 'site_settings_public_read'
  ) then
    create policy "site_settings_public_read"
      on public.site_settings
      for select
      using (true);
  end if;
end $$;

-- ── The row, seeded with what the site printed before this table ─────
insert into public.site_settings (
  id, phone, whatsapp, email,
  instagram_url, facebook_url, youtube_url, pinterest_url,
  family_photo, family_photo_alt, veena_photo, veena_photo_alt
)
values (
  1,
  '+91 98490 00000',
  '919849000000',
  'concierge@vasundharadiamondroof.com',
  'https://www.instagram.com/vasundharadiamondrf/',
  'https://www.facebook.com/VasundharaDiamondRoof',
  null,
  null,
  '/Vasundhara4977.webp',
  'The Kasaraneni family — founders of Vasundhara Diamond Roof',
  '/photos/Vasundhara1544 1 1.jpg',
  'A lady of the house seated with her veena, in Vasundhara heirloom jewellery'
)
on conflict (id) do nothing;
