import { Crest } from "./Logo";
import { KEYWORDS } from "@/data/keywords";
import Link from "next/link";

export function House() {
  return (
    <section id="our-story" className="bg-tan scroll-mt-[var(--header-h)] border-t border-bark/10">
      <div className="mx-auto grid max-w-[78rem] gap-16 px-6 py-24 sm:px-10 lg:grid-cols-12 lg:items-center lg:gap-20 lg:py-32">
        <div className="flex flex-col items-center justify-center lg:col-span-4 lg:items-start">
          <Crest className="h-36 w-auto text-earth sm:h-48 lg:h-56 transition-transform duration-300 hover:scale-[1.02]" title="The Vasundhara crest" />
          <div className="mt-4 text-center lg:text-left">
            <p className="font-display text-lg sm:text-xl font-semibold tracking-wider text-ink">VASUNDHARA</p>
            <p className="script mt-1 text-[0.68rem] tracking-[0.24em] text-bark">COUNTLESS TALES OF PRECIOUS</p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <p className="script text-earth tracking-widest text-xs mb-2 uppercase">Maison Heritage</p>
          <h2 className="max-w-[20ch] font-display text-section leading-[1.15] text-ink">
            Everything here begins as a story
          </h2>

          <p className="mt-8 max-w-[56ch] leading-relaxed text-ink/75">
            The house takes its subjects from the places jewellery has always
            come from in India — the temple, the court, the village workshop.
            Stones are set so they can be unset. Mounts are finished on the side no one sees.
            Nothing is glued, and nothing is built to be worn only once.
          </p>

          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
            {KEYWORDS.map((word) => (
              <li key={word} className="script text-ink/75">
                {word}
              </li>
            ))}
          </ul>

          <div className="mt-10">
            <Link
              href="/our-story"
              className="group inline-flex items-center gap-2 bg-ink px-5 py-3 text-leaf text-xs font-medium tracking-widest transition-all hover:bg-bark shadow-sm"
            >
              <span>Read Our Full Story</span>
              <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">⟶</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
