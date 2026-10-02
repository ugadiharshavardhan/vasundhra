import Image from "next/image";
import Link from "next/link";
import { GALLERY_PHOTOS } from "@/data/galleryPhotos";

/* The archive, moving, straight under the film.
   ══════════════════════════════════════════════════════════════════════

   The first thing below the hero used to be a static four-up of the
   traditions, so the page went from moving film to a still grid in one step
   and the fall was audible. This is the bridge: two ribbons of the house's
   own photographs drifting past each other, edge to edge, under no heading.
   It shows what the three sections below it then explain.

   It is CSS and nothing else — no scroll listener, no observer, no library,
   and so nothing that behaves differently on a phone than on a desktop.

   Each ribbon holds the same run of photographs twice and travels exactly
   half its own width, which lands the second copy precisely where the first
   began; at that instant the animation restarts and nothing has visibly
   happened. That only works if every cell occupies an identical width
   INCLUDING its spacing, so the space is a margin on the cell rather than a
   `gap` on the track — with `gap`, half the track falls half a gap short of
   one run and the loop jumps once a minute, forever. It also requires one run
   to be wider than the window, which twelve cells is at every size the site is
   built for.

   The two rows run opposite ways over durations that do not divide into each
   other, so the pair never falls into step and the section never repeats as a
   whole. They are drawn from opposite ends of the archive and share no
   photograph: the same necklace passing in both directions is the one thing
   that would give the trick away.

   A moving target cannot be clicked, so a row stops while a pointer is over
   it or a link inside it holds focus, and the whole thing stands still for
   anyone who has asked for less motion. */

const ROW_A = ["2", "13", "8", "25", "17", "29", "6", "40", "12", "34", "46", "3"];
const ROW_B = ["44", "23", "36", "5", "47", "31", "20", "42", "15", "27", "39", "11"];

const pick = (ids) =>
  ids.map((id) => GALLERY_PHOTOS.find((photo) => photo.id === id)).filter(Boolean);

function Ribbon({ photos, reverse, duration, label }) {
  /* The run is written out twice. `echo` marks the second copy: it is scenery,
     so it is kept out of the tab order and out of the accessibility tree, and
     it is the copy that is dropped when the ribbon becomes a plain swipeable
     rail for reduced motion. */
  const run = [...photos, ...photos];

  return (
    <div role="group" aria-label={label} className="ribbon">
      <ul
        className={`ribbon-track${reverse ? " reverse" : ""}`}
        style={{ "--ribbon-duration": duration }}
      >
        {run.map((photo, idx) => {
          const echo = idx >= photos.length;
          return (
            <li
              key={`${photo.id}-${idx}`}
              className="ribbon-cell"
              data-echo={echo ? "" : undefined}
              aria-hidden={echo ? "true" : undefined}
            >
              <Link
                href="/jewellery"
                tabIndex={echo ? -1 : undefined}
                className="group block"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan">
                  <Image
                    src={photo.thumb}
                    alt={echo ? "" : photo.title}
                    fill
                    sizes="(min-width: 1024px) 15rem, (min-width: 640px) 13rem, 11rem"
                    /* The cells that are on screen at rest are fetched at
                       once. Anything further along the ribbon is left to load
                       as it approaches — a lazy image that is 3000px to the
                       right has minutes of warning before it is wanted. */
                    loading={!echo && idx < 4 ? "eager" : "lazy"}
                    className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <p className="script mt-3 truncate text-faint transition-colors group-hover:text-ink">
                  {photo.title}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function GalleryRibbon() {
  return (
    <section
      aria-labelledby="ribbon-heading"
      className="overflow-hidden border-t border-hairline bg-paper py-12 lg:py-16"
    >
      <h2 id="ribbon-heading" className="sr-only">
        Photographs from the salon archive
      </h2>

      {/* The paper eats both ends of the ribbons, so a photograph arrives and
          leaves rather than being sliced by an edge that is visibly there. */}
      <div className="ribbon-fade space-y-4 sm:space-y-5">
        <Ribbon
          photos={pick(ROW_A)}
          duration="72s"
          label="Photographs from the archive, first row"
        />
        <Ribbon
          photos={pick(ROW_B)}
          reverse
          duration="94s"
          label="Photographs from the archive, second row"
        />
      </div>

      <div className="mx-auto mt-10 max-w-[84rem] px-6 text-center sm:px-10">
        <Link href="/jewellery" className="rule-link script">
          The salon archive
        </Link>
      </div>
    </section>
  );
}
