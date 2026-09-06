import Image from "next/image";
import Link from "next/link";
import { Crest } from "@/components/Logo";
import { FacetRule } from "@/components/Ornaments";
import { KEYWORDS } from "@/data/keywords";
import { FOUNDERS, PARTICULARS } from "@/data/house";

export const metadata = {
  title: "Our story",
  description:
    "The family behind the house, what the work is chosen against, and why a piece is built to be reset rather than replaced.",
};

export default function OurStoryPage() {
  return (
    <main>
      <section className="bg-paper">
        <div className="mx-auto max-w-[84rem] px-6 pb-4 pt-20 sm:px-10 lg:pt-28">
          <h1 className="max-w-[16ch] text-display leading-[1.02]">Our story</h1>

          <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <p className="prose-line text-lede text-soft lg:col-span-6">
              Jewellery in India has never been only ornament. It is a record of
              who a family was, what it believed, and what it could afford to
              set aside. A piece outlives the occasion it was made for, and it
              is expected to.
            </p>
            <p className="prose-line text-soft lg:col-span-6">
              The house works the way that expectation demands. Stones are set
              so they can be unset. Mounts are finished on the side no one sees.
              Nothing is glued, and nothing is built to be worn once.
            </p>
          </div>

          <FacetRule className="mt-20 max-w-[24rem] text-earth/55" />
        </div>
      </section>

      {/* ── the family ─────────────────────────────────────────────────── */}
      <section
        aria-labelledby="family-heading"
        className="relative overflow-hidden border-t border-hairline bg-paper"
      >
        <Crest
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 top-1/2 hidden h-[24rem] w-auto -translate-y-1/2 text-earth/[0.06] lg:block"
        />

        <div className="relative mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
          <div className="mx-auto max-w-[46rem]">
            <p className="stamp text-faint">The family</p>
            <h2 id="family-heading" className="mt-6 text-section leading-[1.1]">
              A house rather than a shop
            </h2>

            <p className="prose-line mt-8 text-lede text-soft">
              Vasundhara is family-run, and the difference shows in what the
              house refuses to do rather than in what it advertises. Nothing
              enters a collection because it will sell quickly. Nothing is
              finished to a standard that only survives the first wearing.
            </p>

            <p className="prose-line mt-6 text-soft">
              The salons in Hyderabad, Vijayawada and Visakhapatnam are run by
              the same people who commission the work, which is why a piece can
              be brought back years later and be recognised — not from a record,
              but by the person who watched it being made.
            </p>
          </div>
        </div>
      </section>

      {/* ── the founders ───────────────────────────────────────────────────
          Renders from src/data/house.js. Shipped empty on purpose: see the
          note at the top of that file. */}
      {FOUNDERS.length > 0 && (
        <section
          aria-labelledby="founders-heading"
          className="border-t border-hairline bg-paper"
        >
          <div className="mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
            <p className="stamp text-faint">The founders</p>
            <h2
              id="founders-heading"
              className="mt-6 max-w-[20ch] text-section leading-[1.1]"
            >
              The people the house answers to
            </h2>

            <ul className="mt-14 grid gap-x-10 gap-y-14 border-t border-hairline pt-12 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
              {FOUNDERS.map((person) => (
                <li key={person.name}>
                  {person.image && (
                    <div className="relative mb-6 aspect-[4/5] w-full bg-tan">
                      <Image
                        src={person.image}
                        alt={person.alt ?? person.name}
                        fill
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <h3 className="text-title leading-tight">{person.name}</h3>
                  <p className="stamp mt-3 text-earth">{person.role}</p>
                  <p className="prose-line mt-5 text-soft">{person.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ── what makes the work particular ─────────────────────────────── */}
      <section
        aria-labelledby="particulars-heading"
        className="border-t border-hairline bg-paper"
      >
        <div className="mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
          <div className="max-w-[46rem]">
            <p className="stamp text-faint">What the house is for</p>
            <h2
              id="particulars-heading"
              className="mt-6 max-w-[22ch] text-section leading-[1.1]"
            >
              Four things the workshop will not trade away
            </h2>
            <p className="prose-line mt-8 text-soft">
              These are the aims the work is measured against. They cost time
              and they cost margin, and they are the whole reason a piece from
              this house behaves differently thirty years on.
            </p>
          </div>

          <ul className="mt-14 grid gap-10 border-t border-hairline pt-12 sm:grid-cols-2 lg:mt-20 lg:gap-14">
            {PARTICULARS.map(({ title, body }) => (
              <li key={title}>
                <h3 className="max-w-[24ch] text-title leading-tight">{title}</h3>
                <p className="prose-line mt-4 max-w-[52ch] text-soft">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── the vocabulary ─────────────────────────────────────────────── */}
      <section className="border-t border-hairline bg-paper">
        <div className="mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
          <div className="max-w-[46rem]">
            <p className="stamp text-faint">Chosen against</p>
            <h2 className="mt-6 max-w-[22ch] text-section leading-[1.1]">
              Every piece answers to one of these
            </h2>
            <p className="prose-line mt-8 text-soft">
              Nothing enters a collection because it will sell quickly. A piece
              has to belong to one of these before it is made at all.
            </p>
          </div>

          <ul className="mt-12 flex flex-wrap gap-x-8 gap-y-4 border-t border-hairline pt-10">
            {KEYWORDS.map((word) => (
              <li key={word} className="script text-soft">
                {word}
              </li>
            ))}
          </ul>

          <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-4">
            <Link href="/jewellery" className="rule-link script">
              See the four traditions
            </Link>
            <Link href="/private-viewing" className="rule-link script">
              Book a private viewing
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
