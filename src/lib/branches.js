import { createClient } from "@supabase/supabase-js";
import { BRANCHES as STATIC_BRANCHES } from "@/data/branches";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function getBranches() {
  if (!url || !anonKey) return STATIC_BRANCHES;

  try {
    const supabase = createClient(url, anonKey);
    const { data, error } = await supabase
      .from("branches")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return STATIC_BRANCHES;
    }

    return data.map((b) => ({
      id: b.city.toLowerCase(),
      city: b.city,
      name: b.name,
      kind: b.kind || "Store",
      lines: typeof b.address === "string" ? b.address.split(", ") : (b.lines || [b.address]),
      address: b.address,
      phone: b.phone,
      email: b.email,
      hours: b.timings,
      image: b.image || `/branches/${b.city.toLowerCase()}.jpg`,
      alt: `The Vasundhara salon in ${b.city}`,
      map_link: b.map_link,
    }));
  } catch (err) {
    console.warn("Failed to fetch branches from Supabase:", err.message);
    return STATIC_BRANCHES;
  }
}
