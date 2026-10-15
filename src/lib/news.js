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
          fetch(input, { ...init, cache: "no-store", next: { revalidate: 0, tags: [NEWS_TAG] } }),
      },
    });

    const { data, error } = await db
      .from("news")
      .select("*")
      .eq("published", true)
      .order("date", { ascending: false })
      .order("sort_order", { ascending: true });

    let entries = data;
    if (error || !entries || entries.length === 0) {
      entries = FALLBACK;
    }

    // Try reading local store for any updated location, address, or dates
    try {
      const fs = await import("node:fs/promises");
      const path = await import("node:path");
      const storeFile = path.join(process.cwd(), "src", "data", "news-store.json");
      const raw = await fs.readFile(storeFile, "utf-8");
      const storeList = JSON.parse(raw);
      if (Array.isArray(storeList)) {
        const storeMap = new Map();
        storeList.forEach((n) => {
          if (n.id) storeMap.set(String(n.id).toLowerCase(), n);
          if (n.slug) storeMap.set(String(n.slug).toLowerCase(), n);
        });
        entries = entries.map((n) => {
          const fallback =
            (n.id && storeMap.get(String(n.id).toLowerCase())) ||
            (n.slug && storeMap.get(String(n.slug).toLowerCase())) ||
            {};
          return {
            ...n,
            location: n.location || fallback.location || "Jubilee Hills Salon, Hyderabad",
            address: n.address || fallback.address || "",
            start_date: n.start_date || fallback.start_date || n.date,
            end_date: n.end_date || fallback.end_date || n.date,
          };
        });
      }
    } catch {
      // ignore
    }

    // Ensure location/dates have default values if not present
    entries = entries.map((n, i) => {
      const defaultEntry = NEWS_ENTRIES[i % NEWS_ENTRIES.length];
      return {
        ...n,
        location: n.location || defaultEntry?.location || "Jubilee Hills Salon, Hyderabad",
        address: n.address || defaultEntry?.address || "",
        start_date: n.start_date || defaultEntry?.start_date || n.date,
        end_date: n.end_date || defaultEntry?.end_date || n.date,
      };
    });

    return withImages(entries);
  } catch {
    return FALLBACK;
  }
}

export async function getFeaturedNews(limit = 3) {
  const all = await getNews();
  const todayStr = new Date().toISOString().split("T")[0];

  const sorted = [...all].sort((a, b) => {
    const aDate = a.end_date || a.start_date || a.date || "";
    const bDate = b.end_date || b.start_date || b.date || "";
    const aIsFuture = aDate >= todayStr;
    const bIsFuture = bDate >= todayStr;
    const aIsExhibition = a.category?.toLowerCase() === "exhibition";
    const bIsExhibition = b.category?.toLowerCase() === "exhibition";

    // 1. Future exhibitions first
    if (aIsFuture && aIsExhibition && !(bIsFuture && bIsExhibition)) return -1;
    if (bIsFuture && bIsExhibition && !(aIsFuture && aIsExhibition)) return 1;

    // 2. Any future events
    if (aIsFuture && !bIsFuture) return -1;
    if (bIsFuture && !aIsFuture) return 1;

    // 3. Nearest upcoming future date first
    if (aIsFuture && bIsFuture) {
      return aDate.localeCompare(bDate);
    }

    // 4. Default newest past date first
    return bDate.localeCompare(aDate);
  });

  return sorted.slice(0, limit);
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
