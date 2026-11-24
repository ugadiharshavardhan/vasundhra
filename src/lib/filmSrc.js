/* Which cut of a house film to play.

   The masters in public/our-story are the archive: 1080x1920 at ~14.5Mbit/s,
   45MB apiece, and never served. scripts/build-video-derivatives.mjs writes
   two web cuts of each beside them, and this is the one place that knows
   their names, so the garden wall and the House's arch can never disagree
   about what they are asking for.

   The choice is made once, when a film is about to be fetched, from what the
   arch actually measures on this screen — not from a media query kept in step
   with CSS. A film plays inside a painted arch: below md the wall stacks its
   three arches and each is about 300px across, above it they stand side by
   side and each is about 400px, so what a film needs is roughly a third of
   the window, times the screen's pixel ratio.

   The ratio is the part worth being careful about, because it is the one
   that is easy to forget. A 1440px monitor at 1x draws an arch at 420 real
   pixels and a 1440px laptop at 2x draws it at 840: the same CSS width and
   twice the picture. Choosing on window width alone handed the wider cut to
   both, so every ordinary desktop monitor fetched three 720-wide films to
   draw them at 420 — twice the bytes and twice the decode for something
   nobody could see. Three films play at once here, so that is the difference
   between a wall that scrolls smoothly and one that does not.

   A window resized across the boundary is not re-fetched. Swapping a playing
   film for a differently-sized copy of itself costs a stall and a fresh
   decode to gain sharpness nobody asked for, and the wall is a moving
   painting, not a picture anyone is inspecting. */

const WEB = "/our-story/web";
const CUTS = [540, 720]; // what scripts/build-video-derivatives.mjs writes

/* How much of the window one arch takes, in each of the two walls. The
   desktop mural stands its three side by side, so each gets under a third;
   the phone wall stacks them, so each gets most of the width. Read off the
   boxes in arches.json and arches-mobile.json, rounded up. */
const STACKED = 0.8; // below md
const SIDE_BY_SIDE = 0.3; // from md
const MD = 768;

/* How far a cut may be stretched past its own width before the next one up
   is worth twice the bytes. A still photograph would not take this, but
   these are moving, muted and behind a painted frame: an eighth of a
   stretch is invisible in motion, and it is the difference between a 1440px
   monitor at 1x fetching 6MB and fetching 13MB. */
const STRETCH = 1.25;

export function filmSrc(master) {
  if (!/^\/our-story\/(video|5th|6th)\.mp4$/.test(master)) return master;
  const stem = master.replace(/^.*\//, "").replace(/\.[^.]+$/, "");
  const widest = CUTS[CUTS.length - 1];

  let want = widest;
  if (typeof window !== "undefined") {
    const share = window.innerWidth < MD ? STACKED : SIDE_BY_SIDE;
    const dpr = Math.min(window.devicePixelRatio || 1, 2); // past 2x nobody can tell
    want = window.innerWidth * share * dpr; // the arch, in real pixels
  }

  const cut = CUTS.find((w) => w * STRETCH >= want) ?? widest;
  return `${WEB}/${stem}-${cut}.mp4`;
}
