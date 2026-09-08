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

      <div className="relative mx-auto max-w-[84rem] px-4 py-12 sm:px-8 sm:py-16 md:py-20 lg:py-28 lg:px-10">
        {/* Left miniature lotus motif */}
        <div className="pointer-events-none absolute left-0 bottom-12 hidden lg:block w-36 xl:w-44 opacity-85 z-0">
          <Image
            src="/miniatures/lotus-flower.webp"
            alt=""
            width={180}
            height={220}
            className="object-contain"
          />
        </div>

        {/* Right miniature royal lady motif */}
        <div className="pointer-events-none absolute right-0 bottom-4 hidden lg:block w-44 xl:w-52 opacity-85 z-0">
          <Image
            src="/miniatures/royal-lady.webp"
            alt=""
            width={220}
            height={360}
            className="object-contain"
          />
        </div>

        <FacetRule className="mx-auto max-w-[34rem] text-earth/45" />

        <div className="relative mx-auto mt-8 sm:mt-12 lg:mt-14 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-16 z-10">
          <div className="lg:col-span-7">
            <p className="stamp text-faint">The house</p>

            <h2 id="house-heading" className="mt-4 sm:mt-6 text-section leading-[1.1]">
              Everything here begins as a story
            </h2>

            <p className="prose-line mt-4 sm:mt-6 text-lede text-soft">
              The house takes its subjects from the places jewellery has always
              come from in India — the temple, the court, the village workshop.
              Stones are set so they can be{" "}
              <Link href="/jewellery" className="underline decoration-hairline underline-offset-4 transition-colors hover:decoration-earth">
                unset and set again
              </Link>
              . Mounts are finished on the side no one sees. Nothing is glued, and
              nothing is built to be worn only once.
            </p>

            <Link href="/our-story" className="rule-link script mt-6 sm:mt-10 inline-block">
              Our story →
            </Link>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-tan border-2 border-earth/30 rounded-t-[4.5rem] sm:rounded-t-[7rem] shadow-[0_18px_40px_-15px_rgba(154,106,62,0.25)]">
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

        <FacetRule className="mx-auto mt-10 max-w-[34rem] text-earth/45 sm:mt-14 lg:mt-20" />
      </div>
    </section>
  );
}
