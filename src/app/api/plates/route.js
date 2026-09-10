import { NextResponse } from "next/server";

import { getPlates } from "@/lib/jewellery";

/* The catalogue, for the book.
   ══════════════════════════════════════════════════════════════════════

   public/landing-pages/archival-sketchbook.html is a standalone document, so
   it cannot import anything from src/. It fetches this: the same rows out of
   Supabase that the page around it renders, so the book cannot describe a
   piece differently.

   ?group=jewellery or ?group=wedding narrows it to one heading. The book is
   framed by two different pages and each one binds its own book — twenty
   plates on Jewellery, fifteen on Wedding — and it is the frame's src that
   says which, so the book never loads a catalogue it will not show. */
export const revalidate = 3600;

const GROUPS = new Set(["jewellery", "wedding"]);

export async function GET(request) {
  const group = request.nextUrl.searchParams.get("group");
  const all = await getPlates();

  /* An unknown group returns everything rather than nothing: a typo in a
     frame's src should show too much, not leave a visitor with an empty book
     and no clue why. */
  const plates = GROUPS.has(group) ? all.filter((p) => p.group === group) : all;

  return NextResponse.json(
    {
      group: GROUPS.has(group) ? group : "all",
      count: plates.length,
      plates: plates.map((plate) => ({
        id: plate.id,
        code: plate.code,
        category: plate.category,
        categoryLabel: plate.categoryLabel,
        group: plate.group,
        title: plate.title,
        alt: plate.alt,
        image: plate.image,
        thumb: plate.thumb,
        full: plate.full,
        leaf: plate.leaf,
        spec: plate.spec,
        formattedPrice: plate.formattedPrice,
      })),
    },
    {
      headers: {
        "Cache-Control":
          "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
