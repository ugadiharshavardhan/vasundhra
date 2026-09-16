import Image from "next/image";

/* The masthead plate is imported rather than named by path, which is what
   makes re-drawing it show up. Its URL then carries a hash of the file and
   its size comes from the file itself, so dropping a new drawing into
   public/miniatures — which the dev server re-keys on its own, see
   scripts/dev.mjs — changes the URL and every cache between here and the
   screen misses on it instead of serving what it already had, and the new
   drawing's proportions arrive with it. The other plates are named by path
   because they have not changed since they were painted; this is the one
   the house re-draws. */
import heroPlate from "../../public/miniatures/folio/hero.webp";

/* The folio: the pieces the home page is painted with.
   ══════════════════════════════════════════════════════════════════════

   The home page reads as one sheet of parchment that deepens and lightens
   as it goes down, with the miniatures sunk into it, rather than as a stack
   of blocks. The layering is in globals.css under "the folio"; these are
   the parts a section puts in it.

   The plates and ghosts are built by scripts/build-folio-assets.mjs from
   the miniatures in public/miniatures: each is the painting with its paper
   taken out and a deckled edge baked in, so it takes on whatever tone of
   the sheet it is laid over. Replacing one of those miniatures is enough —
   `npm run dev` watches them and re-keys whatever a change invalidates, and
   `npm run build` does the same before it compiles. `npm run folio` is the
   same pass by hand, and `npm run folio -- --force` redraws everything.

   Nothing here moves or should be revealed on scroll, so every layer opts
   out of ScrollReveal with data-no-reveal. */

/* Each section's tone, top to bottom. None is used flat: each one washes
   into the next across the join, under the paintings and the grain. */
export const TONE = {
  collections: "#f3e5ce",
  // a shade of sand between the arcade's champagne and the House's ivory
  pillars: "#efdfc3",
  heritage: "#f6e9d2",
  // steps down from the House toward the milestones' sandstone
  experience: "#ebd9ba",
  milestones: "#e4cda8",
  exhibitions: "#f0dfc5",
  // the store deepens into the footer, which begins on its last tone
  store: "linear-gradient(to bottom, #ecdbbd 55%, #e6d4b5)",
};

export const PLATES = {
  hero: heroPlate,
  arcade: { src: "/miniatures/folio/arcade.webp", width: 2172, height: 724 },
  garden: { src: "/miniatures/folio/garden.webp", width: 1774, height: 887 },
  lake: { src: "/miniatures/folio/lake.webp", width: 1819, height: 818 },
};

const GHOSTS = {
  fort: { width: 720, height: 440 },
  chhatri: { width: 259, height: 560 },
  "flowers-left": { width: 560, height: 258 },
  "flowers-right": { width: 560, height: 258 },
  bough: { width: 379, height: 330 },
  lotuses: { width: 260, height: 307 },
};

/* The section's tone. `last` stops it at the section's foot, for the final
   section, whose bleed would otherwise run on under the footer. */
export function Ground({ tone, last = false }) {
  return (
    <div
      aria-hidden="true"
      data-no-reveal
      className="folio-ground"
      style={{ "--ground": tone, ...(last ? { bottom: 0 } : null) }}
    />
  );
}

/* A plate laid across the section. `className` places and fits it.
   `eager` is for a plate that reaches above the fold — the arcade runs up
   under the masthead, where the drawing above it is line art and this is
   the first picture on the page. */
export function Plate({ name, className = "", sizes = "100vw", style, eager = false }) {
  const plate = PLATES[name];
  return (
    <Image
      src={plate.src}
      alt=""
      aria-hidden="true"
      data-no-reveal
      width={plate.width}
      height={plate.height}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={`folio-art select-none ${className}`}
      style={style}
    />
  );
}

/* A scrap of a plate, very faint. Position it with `className` (it is
   absolutely placed) and give it a width; `opacity` overrides the default
   strength. `flip` mirrors it, for the other side of the page. */
export function Ghost({ name, className = "", opacity, flip = false, sizes = "24rem" }) {
  const ghost = GHOSTS[name];
  return (
    <Image
      src={`/miniatures/folio/ghost-${name}.webp`}
      alt=""
      aria-hidden="true"
      data-no-reveal
      width={ghost.width}
      height={ghost.height}
      sizes={sizes}
      className={`folio-art folio-ghost h-auto select-none ${flip ? "-scale-x-100" : ""} ${className}`}
      style={opacity == null ? undefined : { "--ghost": opacity }}
    />
  );
}

/* The paper's tooth, once over the whole sheet. */
export function Grain() {
  return <div aria-hidden="true" data-no-reveal className="folio-grain" />;
}

/* A small gold ornament: a lozenge on a hairline, the house mark used
   across the site, for setting on a rule. */
export function GoldRule({ className = "" }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 12"
      className={`text-gold ${className}`}
    >
      <path d="M2 6h44M74 6h44" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M60 1.5 63.6 6 60 10.5 56.4 6Z" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M51 6h2.6M66.4 6H69" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
