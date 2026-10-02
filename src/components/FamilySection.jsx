"use client";

import Image from "next/image";
import { Crest } from "./Logo";
import { useSiteSettings } from "./SiteSettingsProvider";

export function FamilySection({ showIndex = false }) {
  const rawPhoto = settings?.family_photo;
  const photo =
    !rawPhoto || rawPhoto.includes("Vasundhara4977")
      ? "/our-story/family.jpeg"
      : rawPhoto;
  const photoAlt =
    settings?.family_photo_alt ||
    "The Kasaraneni family, founders of Vasundhara Diamond Roof";

  return (
    <section
      id="family"
      aria-labelledby="family-heading"
      className="relative overflow-hidden bg-paper border-b border-hairline"
    >
      <Crest
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-1/2 hidden h-[26rem] w-auto -translate-y-1/2 text-earth/[0.05] lg:block"
      />

      <div className="relative mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-18 md:py-24 lg:px-10">
        <div className="mx-auto max-w-[48rem] text-center">
          <p className="stamp text-faint">
            {showIndex ? "1. The Family" : "The Family"}
          </p>
          <h2
            id="family-heading"
            className="mt-4 sm:mt-6 text-section leading-[1.1]"
          >
            Generations Bound by Precious Artistry
          </h2>
          <p className="prose-line mt-6 text-lede text-soft text-center mx-auto max-w-[54ch]">
            Vasundhara is family-run, and the difference shows in what the
            house refuses to do rather than in what it advertises. Nothing
            enters a collection because it will sell quickly. Nothing is
            finished to a standard that only survives the first wearing.
          </p>
        </div>

        {/* ── The Family Founders Photograph ── */}
        <div className="mt-10 sm:mt-14 max-w-[68rem] mx-auto">
          <div className="relative overflow-hidden border border-hairline/80 bg-leaf p-3 sm:p-5 shadow-[0_18px_40px_-20px_rgba(43,39,33,0.15)]">
            <div className="relative aspect-[3/2] w-full overflow-hidden bg-tan border border-hairline/50">
              <Image
                src={photo}
                alt={photoAlt}
                fill
                priority
                sizes="(min-width: 1280px) 68rem, (min-width: 1024px) 90vw, 100vw"
                className="object-cover transition-transform duration-700 hover:scale-[1.01]"
              />
            </div>

            {/* Museum archival caption bar */}
            <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-hairline/60 pt-3 sm:pt-4 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-[0.68rem] uppercase tracking-widest text-earth bg-earth/10 px-2 py-0.5">
                  Plate · The Custodians
                </span>
                <span className="font-medium text-ink">
                  The Kasaraneni Family
                </span>
              </div>
              <p className="script text-soft text-xs sm:text-right">
                Photographed together at the Jubilee Hills Salon, Hyderabad
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[48rem] mt-10 sm:mt-12 text-center">
          <p className="prose-line text-soft max-w-[54ch] mx-auto">
            The salons in Hyderabad, Vijayawada and Visakhapatnam are run by
            the same people who commission the work, which is why a piece can
            be brought back years later and be recognised, not from a record
            but by the person who watched it being made.
          </p>
        </div>
      </div>
    </section>
  );
}
