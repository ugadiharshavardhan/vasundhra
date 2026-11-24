import { contentRoot } from "@/lib/contentRoot";
import { createClient } from "@supabase/supabase-js";
import { SCHEMES } from "@/data/schemes";
import fs from "node:fs/promises";
import path from "node:path";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const SCHEMES_TAG = "schemes";

const STORE_FILE = path.join(
  contentRoot(),
  "src",
  "data",
  "schemes-store.json"
);

async function getFallbackSchemes() {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((s) => s.is_active !== false)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    }
  } catch {
    // Fallback to static in-memory data
  }
  return [...SCHEMES]
    .filter((s) => s.is_active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}

export async function getSchemes() {
  if (!url || !anonKey) {
    return getFallbackSchemes();
  }

  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 1800, tags: [SCHEMES_TAG] } }),
      },
    });

    const { data, error } = await db
      .from("schemes")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return getFallbackSchemes();
    }

    return data;
  } catch {
    return getFallbackSchemes();
  }
}

export async function getSchemeBySlug(slug) {
  const schemes = await getSchemes();
  return schemes.find((s) => s.slug === slug || s.id === slug) || null;
}
