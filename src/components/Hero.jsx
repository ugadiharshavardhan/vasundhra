import Image from "next/image";
import Link from "next/link";

/* Static import, like the folio plates: the URL carries a hash of the file,
   so a re-shot photograph is never served from a stale cache. */
import heroBg from "../../public/miniatures/hero_bg.png";

/* The masthead: the entrance photograph filling the screen under the
   header, held still while the page scrolls over it, and the words on it
   in a single line at the lower left.
   ══════════════════════════════════════════════════════════════════════

   The photograph (public/miniatures/hero_bg.png) is shown as it was taken:
   no tint, no grade, and nothing laid behind the words. From lg it is
   position: fixed, sized to the screen below the header with object-cover
   and its top kept, so the name over the door is never under the
   navigation. The section's clip-path: inset(0) is what keeps a fixed
   picture inside the masthead: without it, it would show through every
   section below. Nothing above the section may take a transform or a
   filter, or the picture stops being fixed to the screen.

   The words stand at the left, below the sunburst mirror on the porch
   wall, as plain ink with nothing behind them and no glow on them. The
   headline's ink is carried further toward the house's black than
   elsewhere, so it holds over the window it crosses.

   On a phone position: fixed is unreliable and a screen-filling crop would
   cut the name over the door, so there the picture keeps its full width,
   scrolls with the page, and the words stand under it.

   The headline is Futura Medium like every title on the site. */

export function Hero() {
  return (
    <section
      id="top"
      aria-label="Vasundhara"
      className="relative -mt-[var(--header-h)] flex flex-col overflow-hidden pt-[var(--header-h)] lg:min-h-svh lg:justify-center lg:[clip-path:inset(0)]"
    >
      <Image
        src={heroBg}
        alt="The entrance of the Vasundhara flagship, its name over the door"
        priority
        sizes="100vw"
        className="hero-photo relative z-[-1] -mt-3 block h-auto w-full select-none sm:-mt-5 lg:fixed lg:inset-x-0 lg:top-[calc(var(--header-h)-2.5rem)] lg:mt-0 lg:h-[calc(100svh-var(--header-h)+2.5rem)] lg:object-cover lg:object-top"
      />

      <div className="relative -mt-[6vw] w-full px-5 pb-12 sm:px-10 sm:pb-16 lg:mt-0 lg:pb-0 lg:pl-[5vw] lg:pr-0 lg:pt-[30vh]">
        <div className="text-left">
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="h-px w-8 shrink-0 bg-earth/50 sm:w-12" />
            <p className="stamp whitespace-nowrap text-earth">A legacy in every detail</p>
          </div>

          <h1
            className="font-title mt-5 whitespace-nowrap text-[clamp(1.2rem,5.3vw,2.6rem)] font-medium leading-[1.12] tracking-[-0.015em] sm:mt-6 lg:text-[clamp(1.7rem,2.5vw,3.1rem)]"
            style={{ color: "color-mix(in srgb, var(--color-earth) 62%, var(--color-ink))" }}
          >
            Made to be reset, not replaced
          </h1>

          <div className="mt-7 sm:mt-9">
            <Link
              href="/jewellery"
              className="script group inline-flex items-center gap-3 whitespace-nowrap border border-earth/70 px-5 py-2.5 text-xs text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:px-8 sm:py-3.5 sm:text-sm"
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
      {/* The foot of the masthead. The photograph is fixed and the section
          slides up over it, so its end has to be drawn by the section, not
          by the picture: the paper comes up over the last of it, then a
          small shadow marks where the masthead ends. */}
      <div
        aria-hidden="true"
        data-no-reveal
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[-1] hidden h-28 lg:block"
        style={{ backgroundImage: "linear-gradient(to bottom, transparent, var(--color-paper) 70%)" }}
      />
      <div
        aria-hidden="true"
        data-no-reveal
        className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-20 lg:block"
        style={{ backgroundImage: "linear-gradient(to bottom, transparent, rgba(92, 64, 36, 0.11))" }}
      />
    </section>
  );
}
