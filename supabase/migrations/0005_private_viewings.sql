-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — private viewing appointments
--
-- One row per appointment requested from /private-viewing. Rows are written
-- only by /api/private-viewings (service role key) and read only in the
-- admin dashboard (/api/admin/crud, same key).
--
-- Safe to re-run: every statement is guarded.
-- ═══════════════════════════════════════════════════════════════════════

create table if not exists public.private_viewings (
  id              uuid primary key default gen_random_uuid(),

  -- What the guest sees on the confirmation and quotes on the phone.
  reference       text not null unique
                  default ('PV-' || upper(substr(md5(gen_random_uuid()::text), 1, 8))),

  -- The salon, by the id the site uses and by name. Text rather than a
  -- foreign key: a booking records where someone asked to go, and it must
  -- survive the salon list changing.
  branch_id       text not null,
  branch_city     text not null,

  name            text not null,
  phone           text not null,

  preferred_date  date not null,
  preferred_time  text not null,
  viewing_type    text not null,

  -- The piece they were looking at, when they arrived from a piece's page.
  piece           text,

  -- Set by staff as the booking is worked, never by the browser.
  notes           text,
  status          text not null default 'new'
                  check (status in ('new','confirmed','completed','cancelled')),

  created_at      timestamptz not null default now()
);

-- The salon works the new ones first, and plans the week by date.
create index if not exists private_viewings_new_idx
  on public.private_viewings (created_at desc) where status = 'new';

create index if not exists private_viewings_date_idx
  on public.private_viewings (preferred_date);

-- ── Row level security ────────────────────────────────────────────────
-- On, with no policies at all: anon and authenticated keys can neither read
-- nor write a row. Bookings carry names and phone numbers, and every path
-- in and out goes through a server route holding the service role key,
-- which bypasses RLS.
alter table public.private_viewings enable row level security;
