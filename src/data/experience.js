/* What the house offers, before and after the sale.
   ══════════════════════════════════════════════════════════════════════

   Read twice: by the Experience page, which sets them out in full, and by
   the section on the home page that introduces it. They live here so the
   two can never say different things — the home page previewing a shorter
   or older version of this copy is exactly the drift this file prevents.

   TODO — confirm before publishing. These describe what a house of this
   kind ordinarily offers; they are not yet verified against what
   Vasundhara actually provides. Names, durations and terms all need the
   owner's word. */
export const OFFERINGS = [
  {
    id: "showroom",
    title: "Visit the showroom",
    body:
      "Pieces are best seen in person, under light that behaves like daylight. Come in and handle them; nothing is kept behind glass that cannot be brought out.",
  },
  {
    id: "commission",
    title: "Commission a piece",
    body:
      "Bring a stone, an heirloom to rework, or an occasion and a budget. The design is drawn before anything is cut, and you approve it before work begins.",
  },
  {
    id: "care",
    title: "Care and restoration",
    body:
      "Settings loosen and gold wears thin. Both are ordinary, and both are fixable. Bring a piece back whenever it needs checking.",
  },
];

/* The home page's glimpse of the same thing: only what it is like inside
   the salon, a line each, so the section reads at a glance and leaves the
   full account to the Experience page. Every line here is already said
   elsewhere on the site (daylight in the gallery, the gemmologist on the
   private viewing page, pieces brought out in OFFERINGS above). */
export const IN_STORE = [
  {
    id: "daylight",
    title: "Seen in daylight",
    body: "Every piece is shown in daylight, never under a display lamp.",
  },
  {
    id: "in-hand",
    title: "In your hands",
    body: "Anything in the salon can be brought out and tried on.",
  },
  {
    id: "private",
    title: "A private room",
    body: "A quiet hour with a gemmologist and the pieces you choose.",
  },
];
