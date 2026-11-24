import { NextResponse } from "next/server";
import { getPlates } from "@/lib/jewellery";
import { normalizeCategory } from "@/data/jewelleryCatalogue";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const category = searchParams.get("category") || "all";
  try {
    const items = (await getPlates()).filter((item) =>
      (category === "all" || item.category === normalizeCategory(category)) &&
      (!q || [item.title, item.code, item.stones, item.category, item.metalType, item.goldQuality, item.alt]
        .some((value) => String(value || "").toLowerCase().includes(q)))
    );
    return NextResponse.json({ query: q, count: items.length, results: items.slice(0, 12).map((item) => ({
      id: item.id, plate_no: item.id, code: item.code, category: item.category,
      title: item.title, alt: item.alt, image: item.full, metal_type: item.metalType,
      gold_quality: item.goldQuality, stones: item.stones, gross_weight_g: item.grossWeightG,
      group: item.group,
    })) }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[search] Catalogue unavailable:", error.message);
    return NextResponse.json({ error: "The collection could not be loaded. Please try again.", results: [] }, { status: 500 });
  }
}
