import { contentRoot } from "@/lib/contentRoot";
import { createClient } from "@supabase/supabase-js";
import { ACHIEVEMENTS } from "@/data/achievements";
import fs from "node:fs/promises";
import path from "node:path";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* The tag /api/admin/crud expires when the dashboard saves an achievement,
   so the change is on the site at the next visit, not when the cache runs
   out. */
export const ACHIEVEMENTS_TAG = "achievements";

const STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "achievements-store.json"
);

async function getFallbackAchievements() {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((a) => a.is_active !== false)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    }
  } catch {
    // Fallback to static in-memory data
  }
  return [...ACHIEVEMENTS]
    .filter((a) => a.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export async function getAchievements() {
  if (!url || !anonKey) {
    return getFallbackAchievements();
  }

  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 1800, tags: [ACHIEVEMENTS_TAG] } }),
      },
    });

    const { data, error } = await db
      .from("achievements")
      .select("id, title, subtitle, highlight, description, body, image, sort_order, is_active")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return getFallbackAchievements();
    }

    return data;
  } catch {
    return getFallbackAchievements();
  }
}
