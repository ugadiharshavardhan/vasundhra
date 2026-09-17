import Image from "next/image";
import Link from "next/link";

import { FEATURED_SHELVES } from "@/data/collections";
import { canOptimize } from "@/lib/imageUrl";
import { getPlates } from "@/lib/jewellery";

import { GoldRule, Ground, Plate, TONE } from "./Folio";

/* Each niche shows the photograph the dashboard holds for its plate, so a
   re-shoot uploaded there reaches the home page too. getPlates() falls back
   to the catalogue file when the database is out of reach, and a plate that
   has gone missing keeps the file's photograph rather than an empty arch. */
async function shelvesWithPhotographs() {
  const plates = await getPlates();

  return FEATURED_SHELVES.map((shelf) => {
    const plate = plates.find((item) => item.code === shelf.code);
    return plate?.full ? { ...shelf, image: plate.full } : shelf;
  });
}

/* The arcade.
   ══════════════════════════════════════════════════════════════════════

   Four cusped niches standing on the miniature panel, and a way through to
   the rest. It replaces the twelve-square grid that used to sit here,
   which showed a dozen pieces and offered one destination.

   ── the arch ────────────────────────────────────────────────────────
   ARCH is a real cusped ogee, not a border-radius standing in for one.
   The profile was traced off the painted arches in the panel itself and
   fitted to a pair of cubics per side (~0.002 rms in bounding-box units,
   sub-pixel at the size these render), so the niches and the architecture
   behind them are the same curve rather than two that resemble each
   other.

   It is written in objectBoundingBox units — every coordinate a fraction
   of the box it fills — which is what lets one definition serve both the
   clip and the stroked rule at any tile size, and why the arcade stays
   crisp where a cropped bitmap of the same shape would not.

   Curve is symmetric about x=.5: the right half is the left half's two
   cubics, reversed and mirrored. */
export const ARCH =
  "M.5 0C.4565 .0773 .2175 .0698 .147 .197C.1583 .2473 .0231 .2244 0 .42" +
  "L0 1L1 1L1 .42C.9769 .2244 .8417 .2473 .853 .197C.7825 .0698 .5435 .0773 .5 0Z";

const ARCH_CLIP = "vdr-arch-niche";

/* The plate's edges are no longer cut here. It is the folio's ink-only
   arcade (see components/Folio.jsx): its paper is the page's own, and its
   deckled edge is baked in, so the hills run out into the pillars below
   and the head runs up into the masthead. */

/* One niche's share of the viewport, so the browser fetches a photograph
   the size it will actually paint: seven across the parchment at desktop,
   four at tablet, two on a phone. */
const NICHE_SIZES = "(min-width: 1024px) 18vw, (min-width: 640px) 22vw, 44vw";

/* No fade and no letterbox: the panel covers the section edge to edge, so
   the heading, the arcade and the button all stand inside the painting
   rather than on paper above and below it.

   What makes that affordable is the section's height. Covering a 3:1 plate
   in a box taller than 3:1 pays for the extra height by cropping the
   sides, and the lady and the rider are painted hard against those sides —
   at the old height it took both of them off. So the vertical rhythm below
   is tuned to keep the section near its own 3:1: at 1440 the crop is about
   30px a side and at 1750 and above there is none at all. The trim that
   does happen is taken off sky and hills, which carry nothing. */

export async function CollectionArches() {
  const shelves = await shelvesWithPhotographs();

  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="relative overflow-x-clip py-14 sm:py-18 lg:py-4"
    >
      <Ground tone={TONE.collections} />

      {/* ── the panel ────────────────────────────────────────────────────
          The miniature is 3:1 and painted to be read whole — a lady with
          her parrot at one end, a rider with his falcon at the other, and
          an empty field of parchment between them for the arcade to stand
          in. So from lg it is locked to the width — `h-auto`, centred both
          ways — rather than fitted to the box. Neither object-fit works
          across the range: cover crops the figures off the sides on a
          section taller than 3:1, and contain letterboxes the panel
          inwards on one shorter than 3:1, which at 2560 left a hard
          vertical seam where the painting stopped. Locking the width spans
          the section at every size and spends the difference on the axis
          that has nothing in it — paper above and below when the section
          is taller, sky and hills clipped when it is shorter.

          Exactly the width, never more. Scaling the panel up to close the
          height difference was tried and reverted: the lady and the rider
          are painted hard against the left and right edges of the plate,
          so the first pixel of overhang takes the lady's head with it.
          100% is the widest the painting survives, and the paper above and
          below is the price of keeping both figures whole.

          Below lg the niches wrap onto two rows and the section is several
          times the panel's height, so covering would show only the empty
          middle of the painting. The panel is width-locked at the head of
          the section instead: the lady and the rider flank the heading, and
          its deckled foot runs out into the folio's parchment, which carries
          the rest of the section.

          lg is therefore where three things switch together — the panel is
          shown whole, the row goes to seven, and the arcade narrows to the
          parchment. Any two without the third puts the niches on top of
          the painting.

          The panel is lifted by --folio-tear so that its top runs up into
          the masthead above and the two sections overlap rather than meet
          on their shared edge. Lifted, not stretched: a taller box would
          change the crop that keeps the lady and the rider whole.

          From lg the panel is cropped to the section, so neither its head
          nor its foot is the painted deckle but a cut edge, and both are
          faded here instead. The head matters now that the masthead above
          is paper: a film used to cover it, and with the film gone an
          unfaded cut ran as a ruled line across the page, straight through
          the drawing of the house. The foot fades for the same reason it
          always did, so the hills run off into the parchment. */}
      <Plate
        name="arcade"
        eager
        sizes="(min-width: 1024px) 100vw, 1px"
        className="hidden lg:block lg:inset-0 lg:h-full lg:w-full lg:object-cover lg:object-center lg:[-webkit-mask-image:linear-gradient(to_bottom,transparent_0,#000_9%,#000_80%,transparent)] lg:[mask-image:linear-gradient(to_bottom,transparent_0,#000_9%,#000_80%,transparent)]"
      />

      {/* ── the phone's arcade ───────────────────────────────────────────
          The panorama is three times as wide as it is tall and two thirds
          of it is bare parchment, so laid across the head of a phone it
          shrinks its two figures to thumbnails and lays a band of nothing
          between them and the heading — a picture with a page under it,
          which is the one thing the folio is not.

          So below lg it is not laid down. The lady and the falconer are
          set into the corners at the size they are painted to be read at,
          hung past the edge of the screen so each reads as the painting
          running on past the page, and the heading stands between them —
          in the field they leave, exactly as it does at desktop width.
          What was the panorama's empty middle is on a phone the section's
          own content.

          They are lifted by --folio-tear with the panorama they came from,
          so the masthead's torn foot still has painting behind it rather
          than bare paper. */}
      <Plate
        name="arcade-lady"
        eager
        sizes="(min-width: 1024px) 1px, (min-width: 420px) 11rem, 46vw"
        className="left-[-2.2rem] top-0 h-auto w-[clamp(6.5rem,46vw,11rem)] translate-y-[calc(var(--folio-tear)*-1)] lg:hidden"
      />
      <Plate
        name="arcade-rider"
        eager
        sizes="(min-width: 1024px) 1px, (min-width: 420px) 11.5rem, 48vw"
        className="right-[-2.2rem] top-0 h-auto w-[clamp(7rem,48vw,11.5rem)] translate-y-[calc(var(--folio-tear)*-1)] lg:hidden"
      />

      <div className="relative mx-auto max-w-[86rem] px-4 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="stamp text-faint">Our Collections</p>

          <h2
            id="collections-heading"
            className="mt-3 font-display text-section leading-tight text-earth"
          >
            Stories in Every Ornament
          </h2>

          {/* The house mark, set small: a lozenge on a hairline. */}
          <GoldRule className="mx-auto mt-2.5 h-2 w-24 opacity-80" />
        </div>

        {/* ── the arcade ─────────────────────────────────────────────────
            Four across from sm, two on a phone, centred so the phone's
            pair sits under the middle of the heading.

            70vw is what the row may occupy, and it is measured off the
            painting rather than chosen: the miniature is not symmetric —
            the lady and her tree run out to about 12% from the left, the
            rider's horse begins at about 86% — so the widest strip of
            clear parchment centred on the page is 2 × (50 − 14). An arcade
            wider than that stands on the painting instead of inside it,
            and every point narrower also shortens the niches, which is
            what keeps the section near the panel's own 3:1. The 72rem cap
            stops four niches from growing to a third of a metre on a very
            wide display. */}
        <ul className="mt-9 flex flex-wrap justify-center gap-x-4 gap-y-8 sm:mt-12 sm:gap-x-6 lg:mx-auto lg:mt-5 lg:w-[70vw] lg:max-w-[72rem] lg:flex-nowrap lg:gap-x-6">
          {shelves.map((shelf) => (
            <li
              key={shelf.id}
              className="w-[calc((100%-1rem)/2)] sm:w-[calc((100%-4.5rem)/4)] lg:w-auto lg:flex-1"
            >
              <Link
                href={shelf.href}
                aria-label={shelf.srLabel}
                className="group block rounded-xs text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth"
              >
                <div className="relative w-full aspect-[37/40]">
                  {/* The niche. Inset so the inlay rule reads as a rule
                      standing off the photograph, not as its edge. */}
                  <div
                    className="absolute inset-[5px] overflow-hidden bg-tan"
                    style={{ clipPath: `url(#${ARCH_CLIP})` }}
                  >
                    <Image
                      src={shelf.image}
                      alt={shelf.alt}
                      fill
                      sizes={NICHE_SIZES}
                      unoptimized={!canOptimize(shelf.image)}
                      className="object-cover transition-transform duration-[900ms] ease-out will-change-transform group-hover:scale-[1.07] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>

                  {/* The gold inlay, tracing the same curve as the clip.
                      overflow-visible because half the stroke sits outside
                      the box; non-scaling-stroke so it stays a hairline
                      whatever width the niche is handed. */}
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 1 1"
                    preserveAspectRatio="none"
                    className="absolute inset-0 h-full w-full overflow-visible text-gold/90 transition-colors duration-500 group-hover:text-earth"
                  >
                    <path
                      d={ARCH}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>

                <h3 className="mt-3 font-display text-[0.86rem] leading-snug text-ink transition-colors duration-300 group-hover:text-bark sm:text-[0.95rem]">
                  {shelf.name}
                </h3>

                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 26 8"
                  className="mx-auto mt-1.5 h-2 w-[26px] text-faint transition-[color,transform] duration-300 group-hover:translate-x-1 group-hover:text-earth motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                >
                  <path
                    d="M0 4h20M16.6 1 20 4l-3.4 3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="square"
                  />
                </svg>
              </Link>
            </li>
          ))}
        </ul>

        {/* Four shelves are on show and seven exist, so this is the way to
            the other three. It sits close under the arcade so that it
            stands inside the parchment with the niches, rather than
            drifting to the bottom of the section and reading as something
            that fell out of it. */}
        <div className="mt-8 text-center sm:mt-9 lg:mt-4">
          <Link
            href="/jewellery"
            className="script group inline-flex items-center gap-2 border border-earth/55 bg-[#f3e5ce]/70 px-4.5 py-2 text-xs sm:px-7 sm:py-3 sm:text-sm text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth"
          >
            View more
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 26 8"
              className="h-2 w-[26px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            >
              <path
                d="M0 4h20M16.6 1 20 4l-3.4 3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="square"
              />
            </svg>
          </Link>
        </div>
      </div>

      {/* The clip definition, once for the whole arcade. Sized to nothing
          rather than hidden with display:none, which drops the definition
          in some engines and takes every niche's shape with it. */}
      <svg
        aria-hidden="true"
        focusable="false"
        className="absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <clipPath id={ARCH_CLIP} clipPathUnits="objectBoundingBox">
            <path d={ARCH} />
          </clipPath>
        </defs>
      </svg>
    </section>
  );
}
