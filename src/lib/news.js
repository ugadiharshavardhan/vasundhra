import { createClient } from "@supabase/supabase-js";
import { NEWS_ENTRIES } from "@/data/news";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* The tag /api/admin/crud expires when the dashboard saves a dispatch, so
   the change is on the site at the next visit, not when the cache runs out. */
export const NEWS_TAG = "news";

/* Newest dispatch first, by the date the dashboard sets on each article.
   sort_order only breaks a tie between two dispatches of the same day. */
const byNewest = (a, b) =>
  String(b.date).localeCompare(String(a.date)) ||
  (a.sort_order ?? a.sortOrder ?? 0) - (b.sort_order ?? b.sortOrder ?? 0);

const FALLBACK = [...NEWS_ENTRIES].sort(byNewest);

export async function getNews() {
  if (!url || !anonKey) {
    return FALLBACK;
  }

  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 1800, tags: [NEWS_TAG] } }),
      },
    });

    const { data, error } = await db
      .from("news")
      .select("id, slug, title, category, date, summary, body, image, published, sort_order")
      .eq("published", true)
      .order("date", { ascending: false })
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return FALLBACK;
    }

    return data;
  } catch {
    return FALLBACK;
  }
}

export async function getFeaturedNews(limit = 3) {
  const all = await getNews();
  return all.slice(0, limit);
}
