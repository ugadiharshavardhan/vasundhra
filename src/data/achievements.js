/* Milestones, accolades, and generational credentials of the house.
   ══════════════════════════════════════════════════════════════════════
   Mirrors public.achievements in Supabase. Used as default seed data and
   local fallback whenever Supabase is unreachable or in development.

   The four honours are the ones on the house's own brochure ("The tale of
   many milestones reached"), in the order they were earned. The year is the
   card's badge; each photograph is matched to its title — the founding
   family for the founding, the lady of the house for her own title, a piece
   from the house's shoot for the design award, the flagship for the store
   award. */

export const ACHIEVEMENTS = [
  {
    id: "ach-1",
    title: "First Woman Entrepreneur in the South of India to initiate a Jewellery Business",
    subtitle: "A Pioneering First",
    highlight: "1997",
    description:
      "A step of courage in the formerly male-dominated industry, Ms. Vasundhara Kasaraneni has become a beacon to many aspirational entrepreneurs since her initiation.",
    body: null,
    image: "/Vasundhara4977.webp",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "ach-2",
    title: "The Woman Entrepreneur of the Year Title",
    subtitle: "Industry Recognition",
    highlight: "2016",
    description:
      "A special jury recognition powered by Telangana & AP Retail Jewellers Association.",
    body: null,
    image: "/photos/Vasundhara1544 1 1.jpg",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "ach-3",
    title: "Best Designer Jewellery Award",
    subtitle: "Design Excellence",
    highlight: "2019",
    description:
      "A prestigious recognition earned from the Merit Awards and Market Research.",
    body: null,
    image: "/photos/web/full/VD_12.03.25_97267.webp",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "ach-4",
    title: "India's Coolest Store Award",
    subtitle: "Store Experience",
    highlight: "2022",
    description:
      "Backed by the renowned HRD, Antwerp and the Couture Show 2022.",
    body: null,
    image: "/branches/hyderabad.jpg",
    sort_order: 4,
    is_active: true,
  },
];
