import { contentRoot } from "@/lib/contentRoot";
import { createClient } from "@supabase/supabase-js";
import { BRANCHES as STATIC_BRANCHES } from "@/data/branches";
import { readFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* The tag /api/admin/crud expires when the dashboard saves a branch, so a
   new photograph or address is on the site at the next visit, not when the
   cache runs out. */
export const BRANCHES_TAG = "branches";

function formatBranch(b) {
  const addressLines = b.lines
    ? b.lines
    : typeof b.address === "string"
    ? b.address.includes("\n")
      ? b.address.split("\n").map((l) => l.trim()).filter(Boolean)
      : b.address.split(", ").map((l) => l.trim()).filter(Boolean)
    : [];

  return {
    id: b.id || b.city?.toLowerCase(),
    city: b.city,
    name: b.name || `Vasundhara ${b.city} Salon`,
    kind: b.kind || "Store",
    lines: addressLines.length > 0 ? addressLines : [b.address || b.city],
    address: b.address,
    phone: b.phone,
    email: b.email,
    hours: b.timings || b.hours || "10:30 AM to 8:30 PM (Daily)",
    image: b.image || `/branches/${(b.city || "").toLowerCase()}.jpg`,
    alt: b.alt || `The Vasundhara salon in ${b.city}`,
    map_link: b.map_link,
    sort_order: b.sort_order ?? 0,
    is_active: b.is_active ?? true,
  };
}

async function getStoreFallback() {
  try {
    const file = path.join(contentRoot(), "src", "data", "branches-store.json");
    const records = JSON.parse(await readFile(file, "utf8"));
    if (Array.isArray(records)) {
      return records.filter((branch) => branch.is_active !== false)
        .map(formatBranch)
        .sort((a, b) => a.sort_order - b.sort_order);
    }
  } catch {
    // Use the bundled branch addresses if the editable store cannot be read.
  }
  return STATIC_BRANCHES;
}

export async function getBranches() {
  const fallback = await getStoreFallback();
  if (!url || !anonKey) return fallback;

  try {
    const supabase = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) =>
          fetch(input, { ...init, next: { revalidate: 3600, tags: [BRANCHES_TAG] } }),
      },
    });
    const { data, error } = await supabase
      .from("branches")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data) {
      return fallback;
    }

    return data.map(formatBranch);
  } catch (err) {
    console.warn("Failed to fetch branches from Supabase, using local store:", err.message);
    return fallback;
  }
}
