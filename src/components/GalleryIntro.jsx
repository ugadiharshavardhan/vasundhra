import Link from "next/link";

import { GalleryWall } from "./GalleryWall";
import { Ground, Motif, TONE } from "./Folio";

/* The way in to the salon archive, on the landing page.
   ══════════════════════════════════════════════════════════════════════

   The archive is the one part of the house that cannot be summarised in
   type: there are hundreds of photographs and the point being made is
   that there are hundreds of them. So the section does not describe the
   Gallery, it runs it — the same drifting wall that heads the Gallery
   route (GalleryWall), with the photographs sliding past each other in
   perspective. A visitor who presses a tile here arrives at the page the
   wall came from and finds the wall already there, still turning.

   It replaces three still photographs in a row, which said "there are
   more of these" in the one way a grid of three cannot show.

   The intro keeps to the page's left margin and the wall takes the rest
   of the width, running on past the right edge of the screen: the same
   division as the Gallery's own head, so the two read as one thing seen
   twice. On a phone they stack, the words first.

   It stands above the exhibitions: the archive is what the house has
   made, and the exhibitions are where to go and see it, which is the
   order those two want to be read in. */
export function GalleryIntro({ plates = [] }) {
  /* The wall wants its tiles shuffled. Straight from the catalogue the
     photographs arrive grouped — every bridal piece, then every groom
     piece — and the columns then drift past each other showing three
     variations on the same necklace at once. A fixed stride through the
     list breaks the grouping up without any randomness, so the server and
     the client lay the wall out identically and the section does not
     change every time the page is built. */
  const shuffled = spread(plates);

  if (shuffled.length < MIN_TILES) return null;

  const items = shuffled.map((plate) => ({
    image: plate.thumb,
    title: plate.title,
  }));

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-intro-heading"
      className="relative scroll-mt-[var(--header-h)] overflow-x-clip py-12 sm:py-16 md:py-20"
    >
      <Ground tone={TONE.gallery} />
      <Motif
        name="lotus-ledge"
        opacity={0.45}
        sizes="10rem"
        className="bottom-0 left-0 hidden w-[8rem] lg:block xl:w-[10rem]"
      />

      <div className="relative lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-center lg:gap-x-8 lg:pl-[max(2.5rem,calc((100vw-84rem)/2+2.5rem))]">
        <div className="relative z-10 px-4 sm:px-8 lg:px-0">
          <p className="stamp text-faint">The salon archive</p>
          <h2
            id="gallery-intro-heading"
            className="mt-2.5 max-w-[18ch] text-section leading-[1.1]"
          >
            A closer look at our world
          </h2>
          {/* No paragraph under the heading. The wall beside it is already
              saying what a line of prose would have said, and saying it
              with the photographs themselves.

              The way in is a button rather than the underlined link it was.
              A link reads as one more thing to read; this section is an
              invitation, and the one thing to do in it should look like
              something to press. */}
          <Link
            href="/jewellery"
            className="script mt-7 inline-flex items-center gap-3 border border-earth/50 px-6 py-3 text-earth transition-colors hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-earth sm:mt-8"
          >
            Explore jewellery
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 18 10"
              className="h-2.5 w-[1.1rem] transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
            >
              <path
                d="M0 5h16M12.5 1.5 16 5l-3.5 3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            </svg>
          </Link>
        </div>

        {/* The wall's own height, not the column's: on a phone it stands
            under the words, and from lg it sets how tall the section is. */}
        <div className="relative mt-8 h-[20rem] sm:mt-10 sm:h-[26rem] lg:mt-0 lg:h-[min(68vh,36rem)]">
          <GalleryWall
            items={items}
            href="/jewellery"
            label="The salon archive, drifting. Press a photograph to open the jewellery archive."
          />
        </div>
      </div>
    </section>
  );
}

/* Below this the wall has too few tiles to fill its columns and repeats
   itself visibly; the section is better not shown at all. */
const MIN_TILES = 8;

/* Walk the list in a stride that shares no factor with its length, so it
   comes back round having touched every item exactly once, in an order
   that no longer follows the grouping it arrived in. */
function spread(plates) {
  const usable = plates.filter((plate) => plate?.thumb);
  const n = usable.length;
  if (n < 3) return usable;

  let stride = Math.max(3, Math.round(n / 7));
  while (stride > 1 && gcd(stride, n) !== 1) stride -= 1;
  if (stride < 2) return usable;

  const out = [];
  for (let i = 0, at = 0; i < n; i += 1, at = (at + stride) % n) {
    out.push(usable[at]);
  }
  return out;
}

const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
