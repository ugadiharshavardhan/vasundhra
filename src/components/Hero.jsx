import Link from "next/link";
import { HouseFilm } from "./HouseFilm";

/* The masthead: the house film full-bleed, the words set into it.
   ══════════════════════════════════════════════════════════════════════

   The copy used to sit on a hard-edged block of paper laid over the film —
   the paper either covered the picture or it did not. That reads as a slab
   dropped on a photograph. The maisons this page is measured against set the
   words *into* the image: a column of type held at one side, centred on
   itself, over film that runs clean edge to edge behind it.

   What holds the words is not a panel behind them. A pale wash sat there for
   a while and read as a white shadow dragged across the picture — the one
   object on the page that was neither paper nor photograph, and it milked out
   the half of the frame it covered.

   The type is light and the film is graded down under it instead. That is the
   opposite operation: nothing is laid on top in a lighter colour, the picture
   simply falls away toward its left edge the way a lit interior already does,
   and white letters sit on it. Ink on bare film is not an option here — the
   footage behind this column runs from a lit beige wall at the top to a dark
   showcase at the bottom within the same shot, and dark type disappears into
   the first of those completely.

   The gradient is long and reaches zero by the middle of the frame, so the
   subject at centre-right is never touched by it.

   The call to action is caps, tracked wide, on a rule: the one place on the
   site where small caps are right is a line that has to hold its own against
   moving film, and at this size sentence case does not.

   The face stays Futura. The reference for this layout is set in a serif;
   borrowing it would mean a second family on a site built on exactly one,
   and the composition is what was worth taking. */
export function Hero() {
  return (
    <section
      id="top"
      aria-label="Vasundhara"
      className="folio-torn-foot relative isolate -mt-[var(--header-h)] flex min-h-svh items-center overflow-hidden bg-ink pt-[var(--header-h)]"
    >
      <HouseFilm className="absolute inset-0 -z-20 h-full w-full object-cover object-center" />

      {/* No grade over the film: it is shown as it was shot. The words
          carry their own soft shadow (below) to hold against it.

          The film ends on a torn edge rather than a ruled one, cut out of
          the section by .folio-torn-foot: through the tear shows the sheet
          itself and the top of the Collections painting, which runs up
          under the film, so the two read as one page. */}

      <div className="w-full px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:px-20 lg:py-24 max-w-[90rem] mx-auto">
        <div className="max-w-2xl text-left drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
          <h1 className="text-lg sm:text-2xl md:text-3xl lg:text-[2.1rem] tracking-wide text-paper leading-snug">
            Made to be reset, not replaced
          </h1>

          <p className="line-clamp-2 mt-3 sm:mt-4 text-xs sm:text-sm text-paper/85 tracking-wide leading-relaxed">
            Uncut stones laid into gold foil, mounts finished on the side no one sees.
          </p>

          <div className="mt-6 sm:mt-8">
            <Link
              href="/jewellery"
              className="inline-block border-b border-paper/65 pb-1.5 text-xs uppercase tracking-[0.22em] text-paper transition-all duration-300 hover:border-paper hover:text-white"
            >
              See the jewellery
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
