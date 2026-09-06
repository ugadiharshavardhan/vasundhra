import Image from "next/image";
import Link from "next/link";
import { Crest } from "./Logo";
import { FacetRule } from "./Ornaments";

export function House() {
  return (
    <section
      id="our-story"
      aria-labelledby="house-heading"
      className="relative scroll-mt-[var(--header-h)] overflow-hidden border-t border-hairline bg-paper"
    >
      {/* the margin ornament: large, very pale, and clipped by the section so
          it reads as pressed into the paper rather than placed on it */}
      <Crest
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-1/2 hidden h-[26rem] w-auto -translate-y-1/2 text-earth/[0.06] lg:block"
      />

      <div className="relative mx-auto max-w-[84rem] px-6 py-20 sm:px-10 lg:py-28">
        <FacetRule className="mx-auto max-w-[34rem] text-earth/45" />

        <div className="mx-auto mt-14 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="stamp text-faint">The house</p>

            <h2 id="house-heading" className="mt-6 text-section leading-[1.1]">
              Everything here begins as a story
            </h2>

            <p className="prose-line mt-8 text-lede text-soft">
              The house takes its subjects from the places jewellery has always
              come from in India — the temple, the court, the village workshop.
              Stones are set so they can be{" "}
              <Link href="/jewellery" className="underline decoration-hairline underline-offset-4 transition-colors hover:decoration-earth">
                unset and set again
              </Link>
              . Mounts are finished on the side no one sees. Nothing is glued, and
              nothing is built to be worn only once.
            </p>

            <p className="prose-line mt-6 text-soft">
              Four traditions run through the work, and a piece belongs to one of
              them before it belongs to a collection. What the family has kept
              hold of, across the salons in{" "}
              <Link href="/experience" className="underline decoration-hairline underline-offset-4 transition-colors hover:decoration-earth">
                Hyderabad, Vijayawada and Visakhapatnam
              </Link>
              , is the part that cannot be bought in: the hand that sets the stone,
              and the expectation that the piece comes back one day to be fitted
              to somebody else.
            </p>

            <Link href="/our-story" className="rule-link script mt-12 inline-block">
              Our story
            </Link>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan border border-hairline/60 shadow-[0_12px_30px_-15px_rgba(43,39,33,0.12)]">
              <Image
                src="/photos/web/full/VD_12.03.25_96666.webp"
                alt="Vasundhara Royal Heirloom diamond craftsmanship"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out hover:scale-105"
              />
            </div>
          </div>
        </div>

        <FacetRule className="mx-auto mt-16 max-w-[34rem] text-earth/45 lg:mt-20" />
      </div>
    </section>
  );
}
