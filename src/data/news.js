/* News, exhibitions, and notes from the atelier.
   ══════════════════════════════════════════════════════════════════════
   Mirrors public.news in Supabase. Used as default seed data and local
   fallback whenever Supabase is unreachable or in development. */

export const NEWS_ENTRIES = [
  {
    id: "news-1",
    slug: "archival-heritage-showcase-jubilee-hills",
    title: "Winter Royal Heritage Showcase: Rare Nizam-Era Polki & Emerald Suites",
    category: "Exhibition",
    date: "2026-11-14",
    start_date: "2026-11-14",
    end_date: "2026-11-20",
    location: "Jubilee Hills Salon, Hyderabad",
    address: "Plot No. 1202, Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033",
    image: "/photos/web/full/VD_12.03.25_96696.webp",
    summary:
      "A private curation of closed-setting syndicate polki and antique Colombian emerald masterpieces exhibited at the flagship Jubilee Hills salon, commemorating three decades of artisanal goldsmithing.",
    body:
      "The showcase brings together rare heirloom ornaments crafted across three decades of the atelier's history. Each piece is mounted in hallmarked 22kt and 24kt gold, hand-burnished by hereditary karigars, and set with untreated gemstones that reflect the architectural grandeur of South Indian and Deccan jewellery traditions.",
    published: true,
    sortOrder: 1,
  },
  {
    id: "news-2",
    slug: "bespoke-bridal-atelier-viewings-2026",
    title: "The Bespoke Bridal Atelier: Winter Haute Joaillerie Exhibition",
    category: "Exhibition",
    date: "2026-12-05",
    start_date: "2026-12-05",
    end_date: "2026-12-12",
    location: "Vijayawada & Visakhapatnam",
    address: "MG Road Salon, Vijayawada & VIP Road Salon, Visakhapatnam",
    image: "/photos/web/full/VD_12.03.25_96762.webp",
    summary:
      "Introducing private bridal consultations and exclusive previews for the upcoming winter wedding season. Master designers work one-on-one with brides to design generational trousseau suites and reset heirloom stones.",
    body:
      "Held within our private viewing suites in Vijayawada and Visakhapatnam, our bespoke bridal service offers families dedicated appointments with principal designers. From customising neckline curvatures to matching rare Basra pearls, every detail is engineered to endure across generations.",
    published: true,
    sortOrder: 2,
  },
  {
    id: "news-3",
    slug: "master-craftsman-retrospective-kundan-tradition",
    title: "The Living Tradition of Hand-Poured Kundan and Jadau Settings",
    category: "Atelier Journal",
    date: "2026-06-02",
    start_date: "2026-06-02",
    end_date: "2026-06-10",
    location: "Atelier Workshop, Hyderabad",
    address: "Road No. 36, Jubilee Hills, Hyderabad",
    image: "/photos/web/full/VD_12.03.25_96819.webp",
    summary:
      "Inside the Hyderabad workshop: how fourth-generation karigars continue the meticulous art of pure 24kt gold foil setting without synthetic adhesives, preserving techniques passed down over centuries.",
    body:
      "A rare visual inquiry into the delicate method of Kundan setting. Using micro-layers of refined 24-carat gold leaf applied under constant hand pressure, master craftsmen securely encase uncut polki diamonds, producing a lustrous, water-clear finish that cannot be replicated by modern casting machines.",
    published: true,
    sortOrder: 3,
  },
];

