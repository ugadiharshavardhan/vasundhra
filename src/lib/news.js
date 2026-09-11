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

/* A dispatch saved without a picture takes one of the house's photographs,
   chosen by its place in the list, so the card on /news, the card on the
   home page and the head of its own article all show the same one. */
const DEFAULT_IMAGES = [
  "/photos/web/full/VD_12.03.25_96696.webp",
  "/photos/web/full/VD_12.03.25_96762.webp",
  "/photos/web/full/VD_12.03.25_96819.webp",
];

const withImages = (entries) =>
  entries.map((entry, i) =>
    entry.image ? entry : { ...entry, image: DEFAULT_IMAGES[i % DEFAULT_IMAGES.length] }
  );

const FALLBACK = withImages([...NEWS_ENTRIES].sort(byNewest));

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

    return withImages(data);
  } catch {
    return FALLBACK;
  }
}

export async function getFeaturedNews(limit = 3) {
  const all = await getNews();
  return all.slice(0, limit);
}

/* One dispatch by its slug, with what its page leads on to:
   - `related`: up to `count` others, those in its own category first,
     then the ones nearest it in time;
   - `latest`: the `count` newest others, for the page's margin.
   Read from the same cached list as /news, so an article can never show a
   different picture or date from its own card. */
export async function getNewsArticle(slug, count = 3) {
  const all = await getNews();
  const index = all.findIndex((entry) => entry.slug === slug);
  if (index === -1) return null;

  const article = all[index];
  const related = all
    .map((entry, i) => ({
      entry,
      distance: Math.abs(i - index),
      sameCategory: Boolean(article.category) && entry.category === article.category,
    }))
    .filter(({ distance }) => distance > 0)
    .sort((a, b) => Number(b.sameCategory) - Number(a.sameCategory) || a.distance - b.distance)
    .slice(0, count)
    .map(({ entry }) => entry);
  const latest = all.filter((_, i) => i !== index).slice(0, count);

  return { article, related, latest };
}
