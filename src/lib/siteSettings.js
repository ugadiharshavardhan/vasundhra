import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_SITE_SETTINGS, withDefaults } from "@/data/siteSettings";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* The tag the admin route revalidates when the dashboard saves, so a new
   phone number or photograph is on the site at the next visit rather than
   at the end of the hour. */
export const SITE_SETTINGS_TAG = "site-settings";

/* The one row of public.site_settings, over the defaults in
   src/data/siteSettings.js. Read with the anon key — the row is public
   (RLS allows select) — and cached for an hour as a floor.

   Wrapped in React's `cache` so the layout, the page and anything else in
   one render share a single read. Never throws: the site must still render
   its contact details if Supabase is down, so every failure falls back. */
export const getSiteSettings = cache(async () => {
  if (!url || !anonKey) return { ...DEFAULT_SITE_SETTINGS };

  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            next: { revalidate: 3600, tags: [SITE_SETTINGS_TAG] },
          }),
      },
    });

    const { data, error } = await db
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) return { ...DEFAULT_SITE_SETTINGS };
    return withDefaults(data);
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
});
