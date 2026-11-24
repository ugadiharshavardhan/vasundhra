import { contentRoot } from "@/lib/contentRoot";
import { createClient } from "@supabase/supabase-js";
import { readFile } from "node:fs/promises";
import path from "node:path";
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

export const RETIRED_DEMO_SLUGS = new Set([
  "archival-heritage-showcase-jubilee-hills",
  "bespoke-bridal-atelier-viewings-2026",
  "master-craftsman-retrospective-kundan-tradition",
]);

function publicEntries(entries) {
  return entries.filter((entry) => entry?.published === true && entry.slug && !RETIRED_DEMO_SLUGS.has(entry.slug))
    .map((entry) => ({
      ...entry,
      image: entry.image || "/branches/hyderabad.jpg",
      image_caption: entry.image ? entry.image_caption : "The Vasundhara Diamond Roof showroom in Jubilee Hills",
    }))
    .sort(byNewest);
}

async function readLocalNews() {
  try {
    const file = path.join(contentRoot(), "src", "data", "news-store.json");
    const entries = JSON.parse(await readFile(file, "utf8"));
    if (Array.isArray(entries)) return publicEntries(entries);
  } catch {
    // Use the documented exhibition archive when the local store is unavailable.
  }
  return publicEntries(NEWS_ENTRIES);
}

export async function getNews() {
  if (!url || !anonKey) return readLocalNews();

  try {
    const db = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, cache: "no-store", next: { revalidate: 0, tags: [NEWS_TAG] } }),
      },
    });
    const { data, error } = await db.from("news").select("*").eq("published", true);
    if (!error && data) return publicEntries(data);
  } catch {
    // The local archive keeps confirmed historical entries available offline.
  }
  return readLocalNews();
}

export async function getFeaturedNews(limit = 3) {
  const all = (await getNews()).filter((entry) => entry.category?.toLowerCase() === "exhibition");
  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  const sorted = [...all].sort((a, b) => {
    const aDate = a.end_date || a.start_date || a.date || "";
    const bDate = b.end_date || b.start_date || b.date || "";
    const aIsFuture = aDate >= todayStr;
    const bIsFuture = bDate >= todayStr;
    if (aIsFuture && !bIsFuture) return -1;
    if (bIsFuture && !aIsFuture) return 1;

    if (aIsFuture && bIsFuture) {
      return aDate.localeCompare(bDate);
    }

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
