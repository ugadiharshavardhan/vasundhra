import Image from "next/image";

/* Every plate and ghost is imported rather than named by path. An import
   carries a hash of the file in its URL, so it is served from /_next/static
   as `public, max-age=31536000, immutable` — fetched once and then read out
   of the browser's own cache for a year, through the optimiser as well,
   which takes the longer of its own floor and the upstream age. Named by
   path instead, the same file comes out of /public as `max-age=0`: every
   visit re-asks for all of it, and the arcade plate alone is 376 KB.

   The hash is also what makes re-drawing one show up. Dropping a new
   painting into public/miniatures — which the dev server re-keys on its
   own, see scripts/dev.mjs — changes the file, so the hash changes, so
   every cache between here and the screen misses on it instead of serving
   what it already had, and the new drawing's proportions arrive with it.
   A long Cache-Control header on /public would have bought the same year
   and broken exactly that. */
import heroPlate from "../../public/miniatures/folio/hero.webp";
import arcadePlate from "../../public/miniatures/folio/arcade.webp";
import gardenPlate from "../../public/miniatures/folio/garden.webp";
import lakePlate from "../../public/miniatures/folio/lake.webp";
import cutArcadeLady from "../../public/miniatures/folio/cut-arcade-lady.webp";
import cutArcadeRider from "../../public/miniatures/folio/cut-arcade-rider.webp";
import cutGardenLady from "../../public/miniatures/folio/cut-garden-lady.webp";
import cutGardenPavilion from "../../public/miniatures/folio/cut-garden-pavilion.webp";
import ghostFort from "../../public/miniatures/folio/ghost-fort.webp";
import ghostChhatri from "../../public/miniatures/folio/ghost-chhatri.webp";
import ghostFlowersLeft from "../../public/miniatures/folio/ghost-flowers-left.webp";
import ghostFlowersRight from "../../public/miniatures/folio/ghost-flowers-right.webp";
import ghostBough from "../../public/miniatures/folio/ghost-bough.webp";
import ghostLotuses from "../../public/miniatures/folio/ghost-lotuses.webp";
/* The eleven paintings the home page is decorated with. Each already has
   its paper taken out (alpha), so they are used as they were given: no
   keying, no crops, no build step. */
import artLotusLedge from "../../public/miniatures/art/lotus-ledge.webp";
import artLadyTree from "../../public/miniatures/art/lady-tree.webp";
import artRider from "../../public/miniatures/art/rider.webp";
import artLadyParrot from "../../public/miniatures/art/lady-parrot.webp";
import artPeacockChhatri from "../../public/miniatures/art/peacock-chhatri.webp";
import artGardenFrame from "../../public/miniatures/art/garden-frame.webp";
import artBoughDome from "../../public/miniatures/art/bough-dome.webp";
import artPavilionTower from "../../public/miniatures/art/pavilion-tower.webp";
import artLakeFlowers from "../../public/miniatures/art/lake-flowers.webp";
import artLakeCity from "../../public/miniatures/art/lake-city.webp";
import artFortDeer from "../../public/miniatures/art/fort-deer.webp";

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

   The decorative layers opt out of ScrollReveal. Some marginal drawings
   have their own slow movement. */

/* Each section's tone, top to bottom. One champagne for the whole site (the
   exhibitions' and the stores'), so nothing changes tone between sections;
   only the store deepens at its foot into the footer. Each still washes into
   the next across the join, under the paintings and the grain. */
export const SITE_TONE = "#eddcc1";

export const TONE = {
  collections: SITE_TONE,
  pillars: SITE_TONE,
  heritage: SITE_TONE,
  experience: SITE_TONE,
  family: SITE_TONE,
  milestones: SITE_TONE,
  gallery: SITE_TONE,
  exhibitions: SITE_TONE,
  // the store deepens into the footer, which begins on its last tone
  store: `linear-gradient(to bottom, ${SITE_TONE} 55%, #e6d4b5)`,
};

export const PLATES = {
  hero: heroPlate,
  arcade: arcadePlate,
  garden: gardenPlate,
  lake: lakePlate,

  /* The cuttings: the groups the two panoramas are painted as, cut out of
     them for a phone, where the panorama itself is all empty middle. See
     "mobile cuttings" in scripts/build-folio-assets.mjs. Each is hung past
     the edge of the screen it belongs to, so it reads as the painting
     carrying on past the page rather than as a picture set on it. */
  "arcade-lady": cutArcadeLady,
  "arcade-rider": cutArcadeRider,
  "garden-lady": cutGardenLady,
  "garden-pavilion": cutGardenPavilion,
};

const GHOSTS = {
  fort: ghostFort,
  chhatri: ghostChhatri,
  "flowers-left": ghostFlowersLeft,
  "flowers-right": ghostFlowersRight,
  bough: ghostBough,
  lotuses: ghostLotuses,
};

/* The paintings, by name. These are the only artwork on the home page. */
const MOTIFS = {
  "lotus-ledge": artLotusLedge,
  "lady-tree": artLadyTree,
  rider: artRider,
  "lady-parrot": artLadyParrot,
  "peacock-chhatri": artPeacockChhatri,
  "garden-frame": artGardenFrame,
  "bough-dome": artBoughDome,
  "pavilion-tower": artPavilionTower,
  "lake-flowers": artLakeFlowers,
  "lake-city": artLakeCity,
  "fort-deer": artFortDeer,
};

const BOTANICAL_GHOSTS = new Set(["flowers-left", "flowers-right", "bough", "lotuses"]);
const BOTANICAL_MOTIFS = new Set(["lotus-ledge", "lake-flowers"]);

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
      src={ghost.src}
      alt=""
      aria-hidden="true"
      data-no-reveal
      width={ghost.width}
      height={ghost.height}
      sizes={sizes}
      className={`folio-art folio-ghost h-auto select-none ${BOTANICAL_GHOSTS.has(name) ? "folio-botanical-motion" : ""} ${flip ? "-scale-x-100" : ""} ${className}`}
      style={opacity == null ? undefined : { "--ghost": opacity }}
    />
  );
}

/* One of the paintings, set in a margin of a section. Multiplied onto the
   sheet so its pale edges take the parchment's tone rather than sitting on
   it as a lighter patch, and held at `opacity` so it stays behind the
   words. Position and size it with `className`; `flip` mirrors it for the
   other side of the page; `sketch` drains it to a pale grey drawing, the
   way a botanical engraving sits in the margin of a printed page. */
export function Motif({ name, className = "", opacity = 0.55, flip = false, sketch = false, sizes = "18rem" }) {
  const { src, width, height } = MOTIFS[name];
  const motion = name === "rider"
    ? "folio-rider-motion"
    : BOTANICAL_MOTIFS.has(name) ? "folio-botanical-motion" : "";
  return (
    <Image
      src={src}
      alt=""
      aria-hidden="true"
      data-no-reveal
      width={width}
      height={height}
      sizes={sizes}
      className={`folio-art folio-motif h-auto select-none ${motion} ${sketch ? "folio-motif-sketch" : ""} ${flip ? "-scale-x-100" : ""} ${className}`}
      style={{ "--motif": opacity }}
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
