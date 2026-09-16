import Link from "next/link";

import { Plate } from "./Folio";

/* The masthead: the house drawn across the whole screen, the words on its
   left margin.
   ══════════════════════════════════════════════════════════════════════

   A film ran here once, full-bleed, with white type over it. It was the one
   thing on the home page that was neither paper nor paint, so the page
   opened on a window and only became a folio at the second screen.

   What stands here now is the house's own drawing — the Hyderabad flagship
   in pencil, an avenue of trees either side, the name cut into the lintel —
   and it is the ground of the section rather than a plate set into it: it
   covers the masthead corner to corner, and the words are set down its left
   margin, level with the porch.

   That is why the drawing is held a little right of centre: the crop gives
   the left margin over to the avenue and the garden wall, which is quiet
   enough to read across, and keeps the porch and the lintel clear of the
   type on every width.

   It is a folio plate, so the cream it was drawn on is keyed out and the
   sheet this page is painted on shows through the whole of it. Laid
   full-bleed, its baked deckle is cropped away at the sides; folio-soft-ends
   feathers what the crop leaves at top and foot, so the drawing still comes
   out of the paper and goes back into it rather than ending on a ruled line,
   and the arcade painting below comes up under it with no seam.

   Because the plate is derived, replacing the drawing in
   public/miniatures/vasundhara-hero.png is only half the change — the build
   has to re-key it. That is no longer something to remember: `npm run dev`
   holds a watcher open on public/miniatures (scripts/dev.mjs), so a new
   drawing is re-keyed and on the page within the second, and `npm run build`
   re-keys anything stale before it compiles.

   The headline is the site's Baskerville rather than its Futura — the one
   place that rule is broken, and the drawing asks for it: against pencil at
   this size a serif is the difference between a masthead and a slide.
   Everything else is the house's own vocabulary: the small label, the earth
   ink, the bordered call to action used at the foot of every other section.

   Nothing here is a stacking context, so the folio's own layers run through
   the section: two screens, one sheet. */

export function Hero() {
  return (
    <section
      id="top"
      aria-label="Vasundhara"
      className="relative -mt-[var(--header-h)] flex min-h-svh flex-col justify-end overflow-hidden pt-[var(--header-h)] sm:justify-center"
    >
      {/* The drawing, corner to corner. Kept off centre both ways: a little
          high, so a wide window crops the empty sky before it crops the
          forecourt; and a little right, so a tall window crops the left
          avenue rather than the porch, leaving the margin the words stand
          on. */}
      <Plate
        name="hero"
        eager
        sizes="100vw"
        className="folio-soft-ends inset-0 h-full w-full object-cover object-[50%_42%] lg:object-[58%_42%]"
      />

      {/* The foot of the sheet: the masthead has to end in paper for the
          arcade below to come up under it with no seam. Nothing runs behind
          the words themselves — the drawing shows through plainly, and the
          ink alone (earth carried toward the document's own black) is what
          keeps the headline legible over it. */}
      <div
        aria-hidden="true"
        data-no-reveal
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[-1] h-[46%]"
        style={{
          backgroundImage:
            "linear-gradient(to top, #f3e5ce 10%, color-mix(in srgb, #f3e5ce 72%, transparent) 34%, color-mix(in srgb, #f3e5ce 30%, transparent) 60%, transparent 84%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[92rem] px-5 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-24 xl:px-20">
        <div className="max-w-[19rem] text-left sm:max-w-[28rem] lg:max-w-[33rem]">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="h-px w-8 bg-earth/50 sm:w-14" />
            <p className="stamp text-earth">A legacy in every detail</p>
          </div>

          {/* Plain ink on paper: no halo, no glow, nothing standing behind
              the letters. What carries the line over a drawing is the wash
              above, which is the sheet itself — the words are on bare paper
              by the time they are read. The one liberty is the ink: earth
              carried a little way towards the document's own black, so it is
              the same hue at full strength rather than a second brown. */}
          <h1
            className="font-description mt-5 text-[clamp(1.65rem,4.4vw,3.9rem)] font-normal leading-[1.08] tracking-[-0.01em] sm:mt-6 sm:leading-[1.06]"
            style={{ color: "color-mix(in srgb, var(--color-earth) 84%, var(--color-ink))" }}
          >
            Made to be reset, not replaced
          </h1>

          <div className="mt-7 sm:mt-9">
            <Link
              href="/jewellery"
              className="script group inline-flex items-center gap-3 border border-earth/70 px-5 py-2.5 text-xs text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:px-8 sm:py-3.5 sm:text-sm"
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
