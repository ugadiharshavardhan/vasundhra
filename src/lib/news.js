import { createClient } from "@supabase/supabase-js";
import { NEWS_ENTRIES } from "@/data/news";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function getNews() {
  if (!url || !anonKey) {
    return NEWS_ENTRIES;
  }

  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 1800 } }),
      },
    });

    const { data, error } = await db
      .from("news")
      .select("id, slug, title, category, date, summary, body, image, published, sort_order")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("date", { ascending: false });

    if (error || !data || data.length === 0) {
      return NEWS_ENTRIES;
    }

    return data;
  } catch {
    return NEWS_ENTRIES;
  }
}

export async function getFeaturedNews(limit = 3) {
  const all = await getNews();
  return all.slice(0, limit);
}
