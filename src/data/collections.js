import { CATALOGUE, CATEGORY_LABEL } from "@/data/jewelleryCatalogue";

/* The seven shelves, as the home page announces them.
   ══════════════════════════════════════════════════════════════════════

   This is the arcade under the hero: one niche per category the house
   actually sells under, so every arch opens a shelf that has pieces in it.
   The four everyday categories live on /jewellery and the three wedding
   ones on /wedding — the same split `group` carries in the catalogue —
   and the ?category= parameter is what PlateBrowser reads to arrive
   already filtered.

   The photograph is named by plate code rather than by file. The code is
   the one identifier that survives a re-shoot: point a shelf at a
   different plate and its picture follows, and a code that no longer
   exists fails the build here instead of rendering a broken niche in
   production. */

const WEB = "/photos/web";

/* Short names, because "jewellery" set four times in a row of arches is
   noise. The catalogue's own longer label is what a screen reader
   announces — see `srLabel` below.

   `featured` is the four the home page stands in its arcade, and it is
   the only thing to change to feature a different four: the arcade renders
   whatever carries the flag, and everything else stays reachable behind
   the View more button. The four chosen span both groups — two everyday
   shelves and two wedding ones — so neither half of the catalogue is
   invisible from the home page. */
/* The featured four are pointed at the database photograph that reads as
   the shelf's name at a glance (the jhumkas for Occasion, a single bangle
   for Everyday, a bride for Bridal, a ring on the hand for Engagement), and
   `alt` describes that photograph rather than the catalogue's piece. */
const SHELVES = [
  {
    id: "occasion",
    name: "Occasion",
    plate: "VDR-OCC-103",
    group: "jewellery",
    featured: true,
    alt: "Emerald and diamond jhumkas with an emerald bead fringe, set on marble",
  },
  {
    id: "daily",
    name: "Everyday",
    plate: "VDR-DLY-203",
    group: "jewellery",
    featured: true,
    alt: "A textured 22kt gold bangle worn on the wrist beside a pink rose",
  },
  { id: "cocktail", name: "Cocktail", plate: "VDR-CKT-401", group: "jewellery" },
  { id: "baby", name: "Baby", plate: "VDR-BBY-303", group: "jewellery" },
  {
    id: "bride",
    name: "Bridal",
    plate: "VDR-BRD-504",
    group: "wedding",
    featured: true,
    alt: "A bride in a silk saree wearing layered temple gold harams",
  },
  { id: "groom", name: "Groom", plate: "VDR-GRM-601", group: "wedding" },
  {
    id: "engagement",
    name: "Engagement",
    plate: "VDR-ENG-703",
    group: "wedding",
    featured: true,
    alt: "A bride's hennaed hand wearing a diamond ring beside a lotus garland",
  },
];

function plateFor(code, shelfId) {
  const plate = CATALOGUE.find((item) => item.code === code);

  if (!plate) {
    throw new Error(
      `[collections] Shelf "${shelfId}" points at plate ${code}, which is not ` +
        "in src/data/jewelleryCatalogue.js. Point it at a plate that exists."
    );
  }

  return plate;
}

export const COLLECTION_SHELVES = SHELVES.map((shelf) => {
  const plate = plateFor(shelf.plate, shelf.id);

  return {
    id: shelf.id,
    name: shelf.name,
    code: plate.code,
    featured: Boolean(shelf.featured),
    srLabel: CATEGORY_LABEL[shelf.id] ?? shelf.name,
    href: `/${shelf.group}?category=${shelf.id}`,
    // the file's photograph; the arcade swaps in the database's when it can
    image: `${WEB}/full/${plate.image}.webp`,
    alt: shelf.alt ?? plate.alt,
  };
});

/* The four the arcade stands, in catalogue order. */
export const FEATURED_SHELVES = COLLECTION_SHELVES.filter(
  (shelf) => shelf.featured
);
