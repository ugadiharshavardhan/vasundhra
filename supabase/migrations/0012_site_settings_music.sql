-- ═══════════════════════════════════════════════════════════════════════
-- Vasundhara Diamond Roof — Site Settings Music URL Column
--
-- Migration: 0012_site_settings_music.sql
-- ═══════════════════════════════════════════════════════════════════════

alter table public.site_settings
  add column if not exists music_url text default '/our-story/vasundharamusic.mp3';

update public.site_settings
  set music_url = '/our-story/vasundharamusic.mp3'
  where music_url is null;
