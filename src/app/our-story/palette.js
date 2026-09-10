/* ── the Our Story palette ─────────────────────────────────────────────
   This page is set from a finished design rather than from the site's
   tokens, and that design sits a shade lighter and browner than paper, ink
   and earth: an ivory ground, a brown ink, a muted bronze where the rest
   of the site has copper. The values live here once, as custom properties
   set on the page's <main>, and every class asks for them by role.

   loading.js sets the same properties, so the ground does not change
   colour when the page arrives. */
export const STORY_PALETTE = {
  "--story-ground": "#f6efe4",
  "--story-sheet": "#fbf8f2",
  "--story-band": "#efe5d5",
  "--story-ink": "#3a291c",
  "--story-text": "#5f4d3c",
  "--story-gold": "#9a7a4d",
  "--story-bronze": "#8a6b43",
  "--story-bronze-deep": "#6c512f",
  "--story-line": "#e3d7c4",
};
