import Image from "next/image";
import Link from "next/link";

/* Static import, like the folio plates: the URL carries a hash of the file,
   so a re-shot photograph is never served from a stale cache. */
import storefront from "../../public/miniatures/storefront.webp";

/* The masthead: the words on the left, and behind them the Hyderabad
   entrance as a faded miniature.
   ══════════════════════════════════════════════════════════════════════

   The photograph (public/miniatures/storefront.webp) is not a picture on the
   page, it is a watermark in the sheet: see .hero-miniature in globals.css
   for how it is sunk, and the foot wash below for how the masthead ends in
   paper so the arcade comes up under it with no seam.

   The headline is Futura Medium like every title on the site. Everything else is the house's own vocabulary:
   the small label, the earth ink, the bordered call to action used at the
   foot of every other section.

   Nothing here is a stacking context, so the folio's own layers run through
   the section: two screens, one sheet. */

export function Hero() {
  return (
    <section
      id="top"
      aria-label="Vasundhara"
      className="relative -mt-[var(--header-h)] flex min-h-svh flex-col justify-end overflow-hidden pt-[var(--header-h)] sm:justify-center"
    >
      {/* The Hyderabad entrance, sunk into the sheet as a miniature: sepia,
          multiplied onto the parchment so its whites take the paper's tone,
          held at a whisper, and feathered to nothing on every side so it has
          no edge. Behind everything; the headline reads on bare paper. */}
      <Image
        src={storefront}
        alt=""
        aria-hidden="true"
        data-no-reveal
        priority
        sizes="100vw"
        className="folio-art hero-miniature inset-x-0 top-[calc(var(--header-h)+1rem)] h-[74%] w-full select-none object-contain object-center"
      />

      {/* The foot of the sheet: the masthead has to end in paper for the
          arcade below to come up under it with no seam. Nothing runs behind
          the words themselves — the miniature is faint enough that the ink
          alone (earth carried toward the document's own black) keeps the
          headline legible over it. */}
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
            className="font-title mt-5 text-[clamp(1.65rem,4.4vw,3.4rem)] font-medium leading-[1.12] tracking-[-0.015em] sm:mt-6 sm:leading-[1.06]"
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
