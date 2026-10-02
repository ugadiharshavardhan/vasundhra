import { createClient } from "@supabase/supabase-js";

import {
  CATALOGUE,
  CATEGORIES,
  CATEGORY_GROUP,
  CATEGORY_LABEL,
  formatPrice,
  normalizeCategory,
  specRows,
} from "@/data/jewelleryCatalogue";
import { LEAF_WIDTH, optimizedSrc } from "@/lib/imageUrl";

/* The catalogue, from Supabase, with the written record behind it.
   ══════════════════════════════════════════════════════════════════════

   Both tables are read together and merged into one ordered run of plates.
   Categories are normalized to: bridal, occasion, pret (with all as the view-all option).

   If Supabase is unreachable — no keys yet, migrations not applied, network
   down in the middle of a shoot — the same thirty-five pieces are served from
   src/data/jewelleryCatalogue.js instead. That file is also what seeds the
   tables, so the fallback cannot drift from the real thing, and a jewellery
   page that renders an empty book is never the failure mode.

   Read with the anon key on purpose. The catalogue is a shop window and the
   RLS policy already limits it to active rows; reaching for the service role
   key to read public data is how service role keys end up in bundles. */

const WEB = "/photos/web";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/* The tag /api/admin/crud expires when the dashboard saves a piece in either
   table, so the change is in the book at the next visit, not when the hour
   runs out. */
export const JEWELLERY_TAG = "jewellery";

const COLUMNS =
  "code, plate_no, category, title, alt, image, metal_type, gold_quality, " +
  "gross_weight_g, net_weight_g, stones, price_inr, sort_order";

const num = (value) =>
  value === null || value === undefined ? null : Number(value);

/* One plate, in the shape the book and the page both read. */
function toPlate(row) {
  const category = normalizeCategory(row.category);
  const price = num(row.price_inr);

  const item = {
    id: row.plate_no,
    code: row.code,
    category,
    categoryLabel: CATEGORY_LABEL[category] ?? category,
    group: "jewellery",
    title: row.title,
    alt: row.alt,
    image: row.image,
    metalType: row.metal_type,
    goldQuality: row.gold_quality,
    grossWeightG: num(row.gross_weight_g),
    netWeightG: num(row.net_weight_g),
    stones: row.stones,
    price_inr: price,
    formattedPrice: formatPrice(price),
    sort: row.sort_order ?? 0,
    thumb:
      row.image &&
        (row.image.startsWith("http://") ||
          row.image.startsWith("https://") ||
          row.image.startsWith("/"))
        ? row.image
        : `${WEB}/thumb/${row.image}.webp`,
    full:
      row.image &&
        (row.image.startsWith("http://") ||
          row.image.startsWith("https://") ||
          row.image.startsWith("/"))
        ? row.image
        : `${WEB}/full/${row.image}.webp`,
  };

  /* What the book draws on its left leaf: the same photograph, through the
     optimiser at the width the leaf needs. The originals include 2 MB PNGs,
     and the book opens on one of them. */
  item.leaf = optimizedSrc(item.full, LEAF_WIDTH);

  return { ...item, spec: specRows(item) };
}

/* The catalogue file already carries every field the page wants, including
   its own derived spec, so all that is missing is the photographs. */
function fromCatalogue() {
  return CATALOGUE.map((item) => {
    const category = normalizeCategory(item.category);
    return {
      ...item,
      category,
      categoryLabel: CATEGORY_LABEL[category] ?? category,
      group: "jewellery",
      price_inr: item.price_inr,
      formattedPrice: item.formattedPrice || formatPrice(item.price_inr),
      thumb: `${WEB}/thumb/${item.image}.webp`,
      full: `${WEB}/full/${item.image}.webp`,
      leaf: optimizedSrc(`${WEB}/full/${item.image}.webp`, LEAF_WIDTH),
    };
  });
}

let warned = false;
function warnOnce(reason) {
  if (warned) return;
  warned = true;
  console.warn(
    `[jewellery] Serving the catalogue from src/data/jewelleryCatalogue.js: ${reason}. ` +
    "Apply supabase/migrations/, then `npm run seed:jewellery`."
  );
}

/* Every active piece, in plate order, from both tables.

   Next caches this for an hour: a catalogue changes when someone edits a row
   in the dashboard, not between two requests, and an uncached read would put
   two round trips in front of every visitor to the Jewellery page. The edit
   itself expires JEWELLERY_TAG, so it does not wait out the hour. */
export async function getPlates() {
  if (!url || !anonKey) {
    warnOnce("Supabase is not configured");
    return fromCatalogue();
  }

  const db = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, next: { revalidate: 3600, tags: [JEWELLERY_TAG] } }),
    },
  });

  const [jewellery, wedding] = await Promise.all([
    db.from("jewellery_items").select(COLUMNS).eq("is_active", true),
    db.from("wedding_jewellery_items").select(COLUMNS).eq("is_active", true),
  ]);

  const failure = jewellery.error ?? wedding.error;
  if (failure) {
    warnOnce(failure.message);
    return fromCatalogue();
  }

  const rows = [...(jewellery.data ?? []), ...(wedding.data ?? [])];
  if (!rows.length) {
    warnOnce("both tables are empty");
    return fromCatalogue();
  }

  /* Migrated but not seeded is a real state and it used to render a book of
     blank spec sheets: the columns existed, so the query succeeded, and every
     value in it was null. An empty table falls back; a table full of empty
     rows has to as well, or the fallback protects against the one failure
     nobody hits and not the one everybody does.

     The test is the whole set, not each row: one piece missing its weight is
     someone mid-edit in the dashboard and their business, and dropping the
     other thirty-four for it would be worse than showing it. */
  if (!rows.some((row) => row.metal_type)) {
    warnOnce("the tables carry no specification; they have not been seeded");
    return fromCatalogue();
  }

  return rows.map(toPlate).sort((a, b) => a.sort - b.sort);
}

/* One heading's worth: 'jewellery' is Occasion, Daily, Baby and Cocktail;
   'wedding' is Bride, Groom and Engagement. */
export async function getPlatesByGroup(group) {
  const plates = await getPlates();
  return plates.filter((plate) => plate.group === group);
}

/* The categories for the gallery / jewellery collection: all, bridal, occasion, pret */
export function categoriesFor(plates = []) {
  return [
    {
      id: "all",
      label: "All",
      count: plates.length,
    },
    {
      id: "bridal",
      label: "Bridal",
      count: plates.filter((plate) => plate.category === "bridal").length,
    },
    {
      id: "occasion",
      label: "Occasion",
      count: plates.filter((plate) => plate.category === "occasion").length,
    },
    {
      id: "pret",
      label: "Pret",
      count: plates.filter((plate) => plate.category === "pret").length,
    },
  ];
}

/* Find an individual piece by code, plate_no, or URL-friendly slug */
export async function getPieceByCodeOrSlug(identifier) {
  if (!identifier) return null;
  const plates = await getPlates();
  const raw = decodeURIComponent(String(identifier)).trim().toLowerCase();
  return (
    plates.find((p) => {
      const code = (p.code || "").toLowerCase();
      const titleSlug = (p.title || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const codeSlug = code.replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      return (
        code === raw ||
        codeSlug === raw ||
        titleSlug === raw ||
        String(p.id).toLowerCase() === raw
      );
    }) || null
  );
}
