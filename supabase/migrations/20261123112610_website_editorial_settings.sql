-- Editable public website content, saved through the authenticated admin settings route.
alter table public.site_settings
  add column if not exists hero_title text,
  add column if not exists hero_subtitle text,
  add column if not exists hero_video text,
  add column if not exists hero_poster text,
  add column if not exists collections_heading text,
  add column if not exists bridal_video text,
  add column if not exists bridal_poster text,
  add column if not exists pret_video text,
  add column if not exists pret_poster text,
  add column if not exists occasion_video text,
  add column if not exists occasion_poster text,
  add column if not exists heritage_heading text,
  add column if not exists heritage_description text,
  add column if not exists craftsmanship_heading text,
  add column if not exists craftsmanship_video text,
  add column if not exists craftsmanship_poster text;
