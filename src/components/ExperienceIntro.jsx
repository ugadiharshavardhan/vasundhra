import Link from "next/link";

import { OFFERINGS } from "@/data/experience";

import { Ghost, Ground, TONE } from "./Folio";

/* The way in to the Experience page.

   It stands between the arcade and the House, which are both full-bleed
   miniature panels, so this one is deliberately quiet: rules and type, and
   no third painting. Three painted panels in a row would read as wallpaper
   and none of them would land.

   It is not, however, a separate sheet. It is the folio's champagne, a
   shade deeper than the arcade's, washed in across the join, and the
   margins keep a memory of the paintings either side: a spray of the
   lake's flowers low on the left, running on into the House, and a
   chhatri faint on the right. Both stay out at the edges; the centre is
   paper.

   The three offerings are set exactly as the Experience page sets them —
   a hairline over each, the title, the body — so arriving there after
   pressing the button feels like the same page continuing rather than a
   different treatment of the same words. */
export function ExperienceIntro() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative scroll-mt-[var(--header-h)] overflow-x-clip"
    >
      <Ground tone={TONE.experience} />
      <Ghost
        name="flowers-left"
        opacity={0.26}
        className="-bottom-16 -left-10 w-[16rem] sm:w-[22rem] lg:w-[26rem]"
      />
      <Ghost
        name="chhatri"
        opacity={0.2}
        className="right-0 top-[12%] hidden w-[8rem] md:block lg:w-[10rem]"
        sizes="10rem"
      />

      <div className="mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:px-10 lg:py-28">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="stamp text-faint">The experience</p>

            <h2
              id="experience-heading"
              className="mt-2.5 max-w-[18ch] text-section leading-[1.1]"
            >
              From your side of the counter
            </h2>

            <p className="line-clamp-2 prose-line mt-3 max-w-[52ch] text-soft sm:mt-4">
              Buying jewellery of this kind is slow on purpose: seeing a piece,
              commissioning one, and looking after it for as long as you have
              it.
            </p>
          </div>

          <Link
            href="/experience"
            className="script group inline-flex shrink-0 items-center gap-2.5 self-start border border-earth/55 px-4 py-2 text-xs sm:px-6 sm:py-3 sm:text-sm text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth md:self-auto"
          >
            What to expect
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

        <ol className="mt-8 grid gap-8 sm:mt-14 sm:gap-10 lg:mt-20 lg:grid-cols-3 lg:gap-12">
          {OFFERINGS.map((offering) => (
            <li
              key={offering.id}
              className="border-t border-gold/35 pt-6 sm:pt-8"
            >
              <h3 className="text-title leading-tight">{offering.title}</h3>
              <p className="line-clamp-2 mt-3 max-w-[44ch] leading-relaxed text-soft sm:mt-4">
                {offering.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
