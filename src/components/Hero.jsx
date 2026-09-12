import Link from "next/link";

import { Plate } from "./Folio";

/* The masthead: the house drawn on the sheet, the words beside it.
   ══════════════════════════════════════════════════════════════════════

   A film ran here, full-bleed, with white type over it. It was the one
   thing on the home page that was neither paper nor paint, so the page
   opened on a window and only became a folio at the second screen.

   What stands here now is the house's own drawing — the Hyderabad flagship
   in pencil, an avenue of trees either side, and four pieces from the house
   sketched in the margins around it.

   It is a folio plate, like the arcade below it and the lake further down:
   npm run folio keys it (see build-folio-assets.mjs), so the cream it was
   drawn on drops out, the sheet this page is painted on shows through the
   whole of it, and its edges are deckled rather than cut. Nothing about it
   is a rectangle laid over the parchment.

   The drawing leaves its left third empty, and that is where the words go:
   the label on its rule, the headline, the way in, and nothing else. There
   was a line of prose under the headline, a scroll mark on the axis and two
   pencilled annotations in the margins; all of them are gone, so the drawing
   is the only thing on the page that is not asked to be read. The building
   keeps its own place rather than being pushed off-centre for the words.

   The headline is the site's Baskerville rather than its Futura — the one
   place that rule is broken, and the drawing asks for it: against pencil at
   this size a serif is the difference between a masthead and a slide.
   Everything else is the house's own vocabulary: the small label, the earth
   ink, the bordered call to action used at the foot of every other section.

   Nothing here is a stacking context, so the folio's own layers run through
   the section and the arcade painting below comes up under its foot: two
   screens, one sheet. */

export function Hero() {
  return (
    <section
      id="top"
      aria-label="Vasundhara"
      className="relative -mt-[var(--header-h)] flex min-h-svh items-center overflow-hidden pt-[var(--header-h)]"
    >
      {/* The plate is drawn for a wide page: there it is laid across the
          whole of it and stands on the section's foot. A phone is neither
          wide nor empty, so there it is enlarged and slid left until the
          building sits under the middle of the screen, below the words. */}
      <Plate
        name="hero"
        eager
        sizes="(min-width: 1024px) 100vw, 200vw"
        className="bottom-0 left-1/2 w-[200%] max-w-none -translate-x-[65%] opacity-80 sm:w-[150%] sm:-translate-x-[62%] sm:opacity-90 lg:left-0 lg:w-full lg:translate-x-0 lg:opacity-100"
      />

      <div className="relative mx-auto w-full max-w-[92rem] px-5 pb-[34vh] pt-12 sm:px-10 sm:pb-[26vh] sm:pt-16 lg:px-14 lg:py-20 xl:px-20">
        <div className="max-w-[19rem] sm:max-w-[26rem] lg:max-w-[31rem]">
          <div className="flex items-center gap-4">
            <p className="stamp text-earth/85">A legacy in every detail</p>
            <span aria-hidden="true" className="h-px w-10 bg-earth/30 sm:w-14" />
          </div>

          <h1 className="font-description mt-5 text-[clamp(2rem,4.4vw,3.9rem)] font-normal leading-[1.06] tracking-[-0.01em] text-earth sm:mt-7">
            Made to be reset, not replaced
          </h1>

          <div className="mt-8 sm:mt-10">
            <Link
              href="/jewellery"
              className="script group inline-flex items-center gap-3 border border-earth/55 px-5 py-2.5 text-xs text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:px-8 sm:py-3.5 sm:text-sm"
            >
              See the jewellery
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
      </div>

    </section>
  );
}
