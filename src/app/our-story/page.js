import { Crest } from "@/components/Logo";
import { FacetRule } from "@/components/Ornaments";
import { KEYWORDS } from "@/data/keywords";

export const metadata = {
  title: "Our story",
  description:
    "A house whose subjects come from the temple, the court and the village workshop.",
};

export default function OurStoryPage() {
  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[78rem] px-6 pb-4 pt-20 sm:px-10 lg:pt-28">
          <h1 className="max-w-[16ch] font-display text-display leading-[0.98] text-ink">Our story</h1>

          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <p className="text-lede leading-relaxed text-ink/75 lg:col-span-6">
              Jewellery in India has never been only ornament. It is a record of
              who a family was, what it believed, and what it could afford to set
              aside. A piece outlives the occasion it was made for, and it is
              expected to.
            </p>
            <p className="leading-relaxed text-ink/75 lg:col-span-6">
              The house works the way that expectation demands. Stones are set so
              they can be unset. Mounts are finished on the side no one sees.
              Nothing is glued, and nothing is built to be worn once.
            </p>
          </div>

          <FacetRule className="mt-20 max-w-[22rem] text-earth/50" />
        </div>
      </section>

      {/* The keyword list is shared with the home page's closing section, but
          the framing here is different: on the home page it introduces the
          house, and on this page it closes the account of where the work comes
          from. Same words, different job — so the two are not one block
          printed twice. */}
      <section className="bg-tan">
        <div className="mx-auto grid max-w-[78rem] gap-16 px-6 py-24 sm:px-10 lg:grid-cols-12 lg:items-center lg:gap-20 lg:py-32">
          <div className="lg:col-span-8">
            <h2 className="max-w-[22ch] font-display text-section leading-[1.15] text-ink">
              What the work is chosen against
            </h2>

            <p className="mt-8 max-w-[56ch] leading-relaxed text-ink/75">
              Nothing enters a collection because it will sell quickly. Each
              piece has to answer to one of these before it is made at all.
            </p>

            <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-4">
              {KEYWORDS.map((word) => (
                <li key={word} className="script text-ink/75">
                  {word}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col items-center justify-center lg:col-span-4 lg:order-first lg:items-start">
            <Crest className="h-36 w-auto text-earth sm:h-48 lg:h-56 transition-transform duration-300 hover:scale-[1.02]" title="The Vasundhara crest" />
            <div className="mt-4 text-center lg:text-left">
              <p className="font-display text-lg sm:text-xl font-semibold tracking-wider text-ink">VASUNDHARA</p>
              <p className="script mt-1 text-[0.68rem] tracking-[0.24em] text-bark">COUNTLESS TALES OF PRECIOUS</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
