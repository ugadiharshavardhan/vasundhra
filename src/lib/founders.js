import { createClient } from "@supabase/supabase-js";
import { FOUNDERS } from "@/data/house";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* The tag /api/admin/crud expires when the dashboard saves a founder, so
   the change is on the site at the next visit, not when the cache runs out. */
export const FOUNDERS_TAG = "founders";

export async function getFounders() {
  if (!url || !anonKey) {
    return FOUNDERS;
  }

  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 3600, tags: [FOUNDERS_TAG] } }),
      },
    });

    const { data, error } = await db
      .from("founders")
      .select("name, rank, role, body, image, alt, sort_order")
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return FOUNDERS;
    }

    return data;
  } catch {
    return FOUNDERS;
  }
}
