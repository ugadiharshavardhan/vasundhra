/* The house catalogue: thirty-five pieces, seven categories, one order.
   ══════════════════════════════════════════════════════════════════════

   This file is the single written record of what the house sells. Two things
   read it and nothing else may:

     · scripts/seed-jewellery.mjs  — pushes it into Supabase
     · src/lib/jewellery.js        — serves it when Supabase is unreachable

   so the table and the fallback can never describe a piece differently.

   The seven categories are the ones the house itself uses — Occasion, Daily,
   Baby and Cocktail under Jewellery; Bride, Groom and Engagement under
   Wedding — and they map one for one onto the two Supabase tables.

   ── The specification ───────────────────────────────────────────────────
   Every piece carries the same five facts, and only those five:

     Metal Type · Gold Quality · Gross Weight · Net Weight · Stones

   They are five typed fields rather than a free-form list of label/value
   pairs. The list came first and went the way free-form lists go: seventy-
   nine different labels across thirty-five pieces, so no two spreads had the
   same shape, "Stone" and "Stones" and "Gems" all meant the same thing, and
   nothing could be sorted, filtered or compared. A shop's specification is a
   fixed form. This is that form.

   Gross weight is the piece as it leaves the bench. Net weight is the metal
   alone, with the stones deducted — equal to gross on a piece that carries
   none, which is why the two are printed side by side rather than one being
   inferred from the other.

   Every one of the five carries a real value on every piece; none of them is
   ever a dash. `goldQuality` therefore holds the purity mark of whatever the
   piece is made of — "22kt" and "18kt" on gold, "950 Platinum" on platinum,
   "925 Sterling" on silver. Under the label the shop already uses, that reads
   slightly wide of the word "gold" on four rings and one pair of anklets, and
   it is the better trade: a spec sheet with a blank row on it tells a buyer
   nothing except that the shop did not finish filling the form in.

   `image` names a file in public/photos/web/. The house shoot predates this
   catalogue, so a plate carries the studio photograph assigned to it rather
   than a photograph of that exact piece; swap the slug as real product
   photography arrives and nothing else has to change. */

export const CATEGORIES = [
  { id: "all", label: "All", group: "jewellery" },
  { id: "bridal", label: "Bridal", group: "jewellery" },
  { id: "occasion", label: "Occasion", group: "jewellery" },
  { id: "pret", label: "Pret", group: "jewellery" },
];

export const CATEGORY_LABEL = {
  all: "All",
  bridal: "Bridal",
  occasion: "Occasion",
  pret: "Pret",
  // Legacy DB backward compatibility
  bride: "Bridal",
  groom: "Bridal",
  engagement: "Bridal",
  daily: "Pret",
  baby: "Pret",
  cocktail: "Pret",
};

export const CATEGORY_GROUP = {
  all: "jewellery",
  bridal: "jewellery",
  occasion: "jewellery",
  pret: "jewellery",
  bride: "jewellery",
  groom: "jewellery",
  engagement: "jewellery",
  daily: "jewellery",
  baby: "jewellery",
  cocktail: "jewellery",
};

export const normalizeCategory = (cat) => {
  if (!cat) return "occasion";
  const c = String(cat).toLowerCase().trim();
  if (c === "bridal" || c === "bride" || c === "groom" || c === "engagement") return "bridal";
  if (c === "pret" || c === "daily" || c === "baby" || c === "cocktail") return "pret";
  if (c === "occasion") return "occasion";
  if (c === "all") return "all";
  return c;
};

/* The single unified jewellery collection heading */
export const GROUPS = [
  {
    id: "jewellery",
    label: "Jewellery",
    href: "/jewellery",
    categories: CATEGORIES.filter((c) => c.id !== "all"),
  },
];

/* Ordered as the book is bound: the four everyday categories first, the three
   wedding ones after. The plate number is position in this array, so the
   array order and the book order are one fact stated once. */
const RAW = [
  /* ── Occasion jewellery ─────────────────────────────────────────────── */
  {
    code: "VDR-OCC-101",
    category: "occasion",
    title: "Basra Pearl & Syndicate Polki Choker",
    alt: "Basra pearl and uncut syndicate polki diamond choker necklace",
    image: "VD_12.03.25_97267",
    price_inr: 850000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 78.4,
    netWeightG: 71.2,
    stones: "Polkies, Pearls And Emeralds",
  },
  {
    code: "VDR-OCC-102",
    category: "occasion",
    title: "South Sea Cultured Pearl & Diamond Haram",
    alt: "Two-strand South Sea pearl haram with brilliant diamond spacers",
    image: "VD_12.03.25_98387",
    price_inr: 1240000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 96.5,
    netWeightG: 82.3,
    stones: "Pearls And Diamonds",
  },
  {
    code: "VDR-OCC-103",
    category: "occasion",
    title: "Zambian Emerald & Rosecut Diamond Jhumka",
    alt: "Antique 22kt gold jhumka earrings set with Zambian emeralds and rosecut diamonds",
    image: "VD_12.03.25_98071R",
    price_inr: 480000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 42.6,
    netWeightG: 37.9,
    stones: "Emeralds And Polkies",
  },
  {
    code: "VDR-OCC-104",
    category: "occasion",
    title: "Uncut Polki & Ruby Jadau Pendant Set",
    alt: "Handcrafted Jadau uncut diamond pendant with matching chandelier earrings",
    image: "VD_12.03.25_97756R",
    price_inr: 390000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 38.2,
    netWeightG: 33.4,
    stones: "Polkies And Rubies",
  },
  {
    code: "VDR-OCC-105",
    category: "occasion",
    title: "Heritage Ruby & Pearl Vanki",
    alt: "Traditional ruby and pearl bridal armlet vanki in 22kt gold",
    image: "VD_12.03.25_98574",
    price_inr: 520000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 54.8,
    netWeightG: 49.6,
    stones: "Rubies And Pearls",
  },

  /* ── Daily jewellery ────────────────────────────────────────────────── */
  {
    code: "VDR-DLY-201",
    category: "pret",
    title: "Four-Claw Solitaire Diamond Pendant",
    alt: "A single round brilliant diamond solitaire pendant on an 18kt white gold chain",
    image: "VD_12.03.25_96842",
    price_inr: 125000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 4.2,
    netWeightG: 3.9,
    stones: "Diamonds",
  },
  {
    code: "VDR-DLY-202",
    category: "pret",
    title: "Micro-Pavé Diamond Huggie Hoops",
    alt: "Pair of 18kt gold diamond huggie hoops set with micro-pavé diamonds",
    image: "VD_12.03.25_96762",
    price_inr: 85000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 6.8,
    netWeightG: 6.35,
    stones: "Diamonds",
  },
  {
    code: "VDR-DLY-203",
    category: "pret",
    title: "Curved Chevron Diamond Mangalsutra",
    alt: "Contemporary short black bead and diamond bar mangalsutra chain",
    image: "VD_12.03.25_98122R",
    price_inr: 95000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 12.4,
    netWeightG: 11.85,
    stones: "Diamonds And Black Beads",
  },
  {
    code: "VDR-DLY-204",
    category: "pret",
    title: "Tri-Colour Diamond Stacking Bands",
    alt: "Set of three stacking diamond bands in tri-colour 18kt gold",
    image: "VD_12.03.25_97536R",
    price_inr: 145000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 9.6,
    netWeightG: 8.85,
    stones: "Diamonds",
  },
  {
    code: "VDR-DLY-205",
    category: "pret",
    title: "Matched Solitaire Diamond Studs",
    alt: "Pair of round brilliant solitaire diamond studs in four-prong 18kt gold",
    image: "VD_12.03.25_97591R",
    price_inr: 160000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 3.4,
    netWeightG: 3.05,
    stones: "Diamonds",
  },

  /* ── Baby jewellery ─────────────────────────────────────────────────── */
  {
    code: "VDR-BBY-301",
    category: "pret",
    title: "22kt Gold & Black Onyx Nazariya Bracelet",
    alt: "Infant black bead and 22kt gold fluted bead nazariya bracelet",
    image: "VD_12.03.25_97600R",
    price_inr: 32000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 6.2,
    netWeightG: 5.9,
    stones: "Black Onyx Beads",
  },
  {
    code: "VDR-BBY-302",
    category: "pret",
    title: "Sterling Silver Infant Ghungroo Payal",
    alt: "Pair of sterling silver baby anklets with delicate tinkling bells",
    image: "VD_12.03.25_97694R",
    price_inr: 18500,
    metalType: "Silver",
    goldQuality: "925 Sterling",
    grossWeightG: 24.6,
    netWeightG: 24.6,
    stones: "None",
  },
  {
    code: "VDR-BBY-303",
    category: "pret",
    title: "Seamless Solid Gold Baby Kadas",
    alt: "Pair of polished 22kt solid gold baby kada bangles",
    image: "VD_12.03.25_97700R",
    price_inr: 68000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 12.5,
    netWeightG: 12.5,
    stones: "None",
  },
  {
    code: "VDR-BBY-304",
    category: "pret",
    title: "Heritage Naming Ceremony Bajuband",
    alt: "Traditional 22kt gold baby armband for infant naming ceremony",
    image: "VD_12.03.25_97747R",
    price_inr: 42000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 7.8,
    netWeightG: 7.8,
    stones: "None",
  },
  {
    code: "VDR-BBY-305",
    category: "pret",
    title: "Enamelled Evil-Eye Gold Pendant",
    alt: "Miniature blue enamelled evil eye pendant with 18kt gold chain",
    image: "VD_12.03.25_97834R",
    price_inr: 28000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 3.8,
    netWeightG: 3.6,
    stones: "Black Beads And Enamel",
  },

  /* ── Cocktail jewellery ─────────────────────────────────────────────── */
  {
    code: "VDR-CKT-401",
    category: "pret",
    title: "Colombian Emerald & Diamond Cocktail Ring",
    alt: "Magnificent Colombian emerald cabochon cocktail ring framed by brilliant diamonds",
    image: "VD_12.03.25_97868R",
    price_inr: 620000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 11.2,
    netWeightG: 8.6,
    stones: "Emeralds And Diamonds",
  },
  {
    code: "VDR-CKT-402",
    category: "pret",
    title: "Broad Diamond Pavé & Baguette Bangle",
    alt: "Statement broad diamond cuff bangle in 18kt white gold",
    image: "VD_12.03.25_97893R",
    price_inr: 780000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 28.4,
    netWeightG: 24.1,
    stones: "Diamonds",
  },
  {
    code: "VDR-CKT-403",
    category: "pret",
    title: "Three-Tier Polki & Tourmaline Chandelier Earrings",
    alt: "Three-tier polki diamond and pink tourmaline chandelier earrings",
    image: "VD_12.03.25_97908R",
    price_inr: 540000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 46.8,
    netWeightG: 41.2,
    stones: "Polkies And Tourmaline",
  },
  {
    code: "VDR-CKT-404",
    category: "pret",
    title: "Classic 4-Claw Diamond Tennis Bracelet",
    alt: "Continuous line-set diamond tennis bracelet in platinum and white gold",
    image: "VD_12.03.25_97951R",
    price_inr: 890000,
    metalType: "Platinum",
    goldQuality: "950 Platinum",
    grossWeightG: 22.6,
    netWeightG: 18.4,
    stones: "Diamonds",
  },
  {
    code: "VDR-CKT-405",
    category: "pret",
    title: "Hand-Hammered 22kt Gold & Raw Diamond Cuff",
    alt: "Bold architectural hammered 22kt gold cuff set with raw slice diamonds",
    image: "VD_12.03.25_98031R",
    price_inr: 460000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 54.0,
    netWeightG: 51.3,
    stones: "Raw Slice Polkies",
  },

  /* ── Bride ──────────────────────────────────────────────────────────── */
  {
    code: "VDR-BRD-501",
    category: "bridal",
    title: "Royal Kundan Polki & Emerald Matha Patti",
    alt: "Elaborate uncut diamond polki and emerald bridal matha patti forehead ornament",
    image: "VD_12.03.25_98038R",
    price_inr: 720000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 32.4,
    netWeightG: 27.6,
    stones: "Polkies, Emeralds And Pearls",
  },
  {
    code: "VDR-BRD-502",
    category: "bridal",
    title: "Hyderabadi Pearl & Polki Bridal Nath",
    alt: "Ornate Hyderabadi bridal nath nose ring with pearls and uncut diamonds",
    image: "VD_12.03.25_98089R",
    price_inr: 240000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 14.6,
    netWeightG: 12.2,
    stones: "Polkies, Rubies And Pearls",
  },
  {
    code: "VDR-BRD-503",
    category: "bridal",
    title: "Antique Temple Gold Bridal Vanki",
    alt: "Temple gold bridal armlet vanki featuring Goddess Lakshmi in 22kt gold",
    image: "VD_12.03.25_98165R",
    price_inr: 580000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 62.3,
    netWeightG: 56.4,
    stones: "Kemp Rubies, Emeralds And Pearls",
  },
  {
    code: "VDR-BRD-504",
    category: "bridal",
    title: "Heritage Kasu Haram with Diamond Accents",
    alt: "Long bridal coin haram necklace set with diamonds and 22kt gold coins",
    image: "VD_12.03.25_98283R",
    price_inr: 1450000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 112.0,
    netWeightG: 105.6,
    stones: "Diamonds",
  },
  {
    code: "VDR-BRD-505",
    category: "bridal",
    title: "Royal Jadau Bridal Kamarbandh",
    alt: "Magnificent bridal gold waist belt kamarbandh studded with polki and rubies",
    image: "VD_12.03.25_98317",
    price_inr: 1100000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 135.0,
    netWeightG: 126.8,
    stones: "Polkies, Rubies And Pearls",
  },

  /* ── Groom ──────────────────────────────────────────────────────────── */
  {
    code: "VDR-GRM-601",
    category: "bridal",
    title: "Royal Nizam Polki & Emerald Sarpech",
    alt: "Nizam-inspired polki and emerald sarpech royal turban jewel for the groom",
    image: "VD_12.03.25_98320",
    price_inr: 650000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 48.2,
    netWeightG: 42.1,
    stones: "Polkies And Emeralds",
  },
  {
    code: "VDR-GRM-602",
    category: "bridal",
    title: "Antique Pearl & Diamond Kalgi",
    alt: "Ornate groom kalgi turban feather mount with Basra pearl tassel",
    image: "VD_12.03.25_98325",
    price_inr: 490000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 36.4,
    netWeightG: 32.2,
    stones: "Polkies And Pearls",
  },
  {
    code: "VDR-GRM-603",
    category: "bridal",
    title: "Handcrafted Ruby & 22kt Gold Sherwani Buttons",
    alt: "Luxury set of 22kt gold sherwani buttons set with Burmese rubies",
    image: "VD_12.03.25_98337",
    price_inr: 320000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 36.0,
    netWeightG: 33.4,
    stones: "Rubies",
  },
  {
    code: "VDR-GRM-604",
    category: "bridal",
    title: "Royal Multi-Strand Emerald Bead Kantha",
    alt: "Five-strand groom emerald bead kantha necklace with diamond spacers",
    image: "VD_12.03.25_98338",
    price_inr: 980000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 68.4,
    netWeightG: 26.4,
    stones: "Emeralds And Diamonds",
  },
  {
    code: "VDR-GRM-605",
    category: "bridal",
    title: "Heritage Paisley Polki Brooch",
    alt: "Handcrafted paisley motif polki diamond and ruby groom brooch",
    image: "VD_12.03.25_98464",
    price_inr: 380000,
    metalType: "Gold",
    goldQuality: "22kt",
    grossWeightG: 26.8,
    netWeightG: 23.1,
    stones: "Polkies, Rubies And Pearls",
  },

  /* ── Engagement ─────────────────────────────────────────────────────── */
  {
    code: "VDR-ENG-701",
    category: "bridal",
    title: "Six-Prong Diamond Solitaire Ring",
    alt: "Classic 1.50 carat diamond solitaire engagement ring in platinum",
    image: "VD_12.03.25_98542",
    price_inr: 950000,
    metalType: "Platinum",
    goldQuality: "950 Platinum",
    grossWeightG: 6.4,
    netWeightG: 6.2,
    stones: "Diamonds",
  },
  {
    code: "VDR-ENG-702",
    category: "bridal",
    title: "Cushion-Cut Diamond Halo Ring",
    alt: "Cushion-cut diamond engagement ring with delicate diamond halo",
    image: "VD_12.03.25_98545",
    price_inr: 680000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 5.8,
    netWeightG: 5.35,
    stones: "Diamonds",
  },
  {
    code: "VDR-ENG-703",
    category: "bridal",
    title: "Trilogy Three-Stone Diamond Ring",
    alt: "Three-stone trilogy diamond ring in platinum setting",
    image: "VD_12.03.25_96666",
    price_inr: 740000,
    metalType: "Platinum",
    goldQuality: "950 Platinum",
    grossWeightG: 7.2,
    netWeightG: 6.9,
    stones: "Diamonds",
  },
  {
    code: "VDR-ENG-704",
    category: "bridal",
    title: "Full Channel-Set Diamond Eternity Band",
    alt: "Full circle channel-set diamond eternity band in platinum",
    image: "VD_12.03.25_96696",
    price_inr: 360000,
    metalType: "Platinum",
    goldQuality: "950 Platinum",
    grossWeightG: 5.6,
    netWeightG: 5.2,
    stones: "Diamonds",
  },
  {
    code: "VDR-ENG-705",
    category: "bridal",
    title: "His & Hers Matching Diamond Couple Bands",
    alt: "Matched set of bride and groom engagement bands in 18kt two-tone gold",
    image: "VD_12.03.25_96736",
    price_inr: 210000,
    metalType: "Gold",
    goldQuality: "18kt",
    grossWeightG: 14.8,
    netWeightG: 14.55,
    stones: "Diamonds",
  },
];

/* Grams, printed the way a bench slip prints them: two decimals, always, so
   a column of weights lines up on the point. */
export const grams = (value) =>
  value === null || value === undefined ? "On request" : `${Number(value).toFixed(2)} Grams`;

/* The specification as the five rows a spread and a detail panel both show.
   Derived rather than stored, so there is exactly one place that decides
   what the form is and in what order it reads. */
export const specRows = (item) => [
  ["Metal Type", item.metalType],
  ["Gold Quality", item.goldQuality],
  ["Gross Weight", grams(item.grossWeightG)],
  ["Net Weight", grams(item.netWeightG)],
  ["Stones", item.stones],
];

export const formatPrice = (value) =>
  value === null || value === undefined
    ? null
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(Number(value));

/* The plate number is position in the book, so it is derived here rather than
   written thirty-five times and kept in step by hand. */
export const CATALOGUE = RAW.map((item, i) => ({
  ...item,
  id: String(i + 1).padStart(2, "0"),
  sort: i + 1,
  group: CATEGORY_GROUP[item.category],
  categoryLabel: CATEGORY_LABEL[item.category],
  spec: specRows(item),
  formattedPrice: formatPrice(item.price_inr),
}));

export const JEWELLERY_ITEMS = CATALOGUE.filter((i) => i.group === "jewellery");
export const WEDDING_ITEMS = CATALOGUE.filter((i) => i.group === "wedding");
