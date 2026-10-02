import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CATALOGUE, normalizeCategory } from "@/data/jewelleryCatalogue";

const BUCKET = "jewellery-images";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !serviceKey) return null;

  try {
    return createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  } catch {
    return null;
  }
}

const resolveImage = (img) => {
  if (!img) return null;
  if (img.startsWith("http://") || img.startsWith("https://") || img.startsWith("/")) {
    return img;
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url) {
    return `${url}/storage/v1/object/public/${BUCKET}/${img}.webp`;
  }
  return `/photos/web/full/${img}.webp`;
};

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const categoryFilter = searchParams.get("category") || "all";

  try {
    let items = [];
    const supabase = getSupabase();

    if (supabase) {
      try {
        const [jewelleryRes, weddingRes] = await Promise.all([
          supabase
            .from("jewellery_items")
            .select("id, plate_no, code, category, title, alt, image, metal_type, gold_quality, stones, gross_weight_g, is_active")
            .eq("is_active", true),
          supabase
            .from("wedding_jewellery_items")
            .select("id, plate_no, code, category, title, alt, image, metal_type, gold_quality, stones, gross_weight_g, is_active")
            .eq("is_active", true),
        ]);

        if (!jewelleryRes.error && jewelleryRes.data) {
          items.push(
            ...jewelleryRes.data.map((item) => ({
              ...item,
              category: normalizeCategory(item.category),
              group: "jewellery",
              image: resolveImage(item.image),
            }))
          );
        }

        if (!weddingRes.error && weddingRes.data) {
          items.push(
            ...weddingRes.data.map((item) => ({
              ...item,
              category: normalizeCategory(item.category),
              group: "jewellery",
              image: resolveImage(item.image),
            }))
          );
        }
      } catch (dbErr) {
        console.warn("[search] DB fetch failed, falling back to catalogue:", dbErr?.message);
      }
    }

    // Fallback if database returned empty
    if (items.length === 0) {
      items = CATALOGUE.map((c) => ({
        id: c.plate_no || c.code,
        plate_no: c.plate_no,
        code: c.code,
        category: normalizeCategory(c.category),
        title: c.title,
        alt: c.alt,
        image: resolveImage(c.image),
        metal_type: c.metal_type,
        gold_quality: c.gold_quality,
        stones: c.stones,
        gross_weight_g: c.gross_weight_g,
        group: "jewellery",
      }));
    }

    // Filter by category if requested
    if (categoryFilter !== "all") {
      items = items.filter(
        (i) => i.category?.toLowerCase() === categoryFilter.toLowerCase()
      );
    }

    // Filter by query
    let filtered = items;
    if (q) {
      filtered = items.filter((item) => {
        const titleMatch = item.title?.toLowerCase().includes(q);
        const codeMatch = item.code?.toLowerCase().includes(q);
        const stonesMatch = item.stones?.toLowerCase().includes(q);
        const categoryMatch = item.category?.toLowerCase().includes(q);
        const metalMatch = item.metal_type?.toLowerCase().includes(q);
        const goldMatch = item.gold_quality?.toLowerCase().includes(q);
        return titleMatch || codeMatch || stonesMatch || categoryMatch || metalMatch || goldMatch;
      });
    }

    return NextResponse.json(
      {
        query: q,
        count: filtered.length,
        results: filtered.slice(0, 12), // Top 12 relevant suggestions
      },
      {
        headers: {
          "Cache-Control": "public, max-age=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err.message, results: [] },
      { status: 500 }
    );
  }
}
