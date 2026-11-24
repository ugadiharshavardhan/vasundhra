import { contentRoot } from "@/lib/contentRoot";
import { createClient } from "@supabase/supabase-js";
import { FOUNDERS } from "@/data/house";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* The tag /api/admin/crud expires when the dashboard saves a founder, so
   the change is on the site at the next visit, not when the cache runs out. */
export const FOUNDERS_TAG = "founders";

export async function getFounders() {
  let founders = FOUNDERS.map((f, i) => ({ ...f, sort_order: i + 1, is_active: true }));

  let usingDatabase = false;

  if (url && anonKey) {
    try {
      const db = createClient(url, anonKey, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
          fetch: (input, init) =>
            fetch(input, { ...init, cache: "no-store", next: { revalidate: 0, tags: [FOUNDERS_TAG] } }),
        },
      });

      const { data, error } = await db
        .from("founders")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && data && data.length > 0) {
        founders = data;
        usingDatabase = true;
      }
    } catch {
      // ignore
    }
  }

  // Read local store for any is_active overrides
  try {
    const fs = await import("node:fs/promises");
    const path = await import("node:path");
    const storeFile = path.join(contentRoot(), "src", "data", "founders-store.json");
    const raw = await fs.readFile(storeFile, "utf-8");
    const storeList = JSON.parse(raw);
    if (Array.isArray(storeList) && !usingDatabase) {
      return storeList
        .filter((founder) => founder.is_active !== false)
        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    }
    if (Array.isArray(storeList)) {
      const idMap = new Map();
      const nameMap = new Map();
      storeList.forEach((s) => {
        if (s.id) idMap.set(String(s.id).toLowerCase(), s.is_active);
        if (s.name) nameMap.set(String(s.name).toLowerCase(), s.is_active);
      });

      founders = founders.map((f) => {
        const storeVal =
          (f.id && idMap.has(String(f.id).toLowerCase()))
            ? idMap.get(String(f.id).toLowerCase())
            : (f.name && nameMap.has(String(f.name).toLowerCase()))
            ? nameMap.get(String(f.name).toLowerCase())
            : undefined;

        const isActive =
          storeVal !== undefined
            ? storeVal
            : (f.is_active !== undefined ? f.is_active : true);

        return { ...f, is_active: isActive };
      });
    }
  } catch {
    // ignore
  }

  // Only return executors set to "Appear" (is_active !== false)
  return founders.filter((f) => f.is_active !== false);
}
