import { contentRoot } from "@/lib/contentRoot";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_SITE_SETTINGS, withDefaults } from "@/data/siteSettings";
import fs from "node:fs/promises";
import path from "node:path";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const SITE_SETTINGS_TAG = "site-settings";

const SETTINGS_STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "site-settings-store.json"
);

async function getLocalStore() {
  try {
    const raw = await fs.readFile(SETTINGS_STORE_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export const getSiteSettings = cache(async () => {
  const localStore = await getLocalStore();

  if (!url || !anonKey) {
    return withDefaults({ ...DEFAULT_SITE_SETTINGS, ...localStore });
  }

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

    const { data } = await db
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    return withDefaults({ ...localStore, ...(data || {}) });
  } catch {
    return withDefaults({ ...DEFAULT_SITE_SETTINGS, ...localStore });
  }
});
