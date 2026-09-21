import Image from "next/image";

import { Ground, Motif, TONE } from "./Folio";
import { getFounders } from "@/lib/founders";
import { canOptimize } from "@/lib/imageUrl";
import { getSiteSettings } from "@/lib/siteSettings";

/* A family legacy.
   ══════════════════════════════════════════════════════════════════════

   The family photograph in a thin gold frame on the left, the title and a
   single line of copy beside it, and under them the founders, one small
   card each. Names and offices come from the dashboard's founders, so the
   cards follow whatever the roster is.

   On a phone the order is title, photograph, line; from lg the title and
   the line stand in the right column and the photograph spans both rows.
   The frame is drawn, not an image: a hairline box with a square set at
   each corner, and the photograph a few pixels inside it. */

const FALLBACK_PHOTO = "/Vasundhara4977.webp";

export async function FamilyLegacy() {
  const [settings, founders] = await Promise.all([getSiteSettings(), getFounders()]);
  const photo = settings?.family_photo || FALLBACK_PHOTO;
  const photoAlt =
    settings?.family_photo_alt ||
    "The Kasaraneni family, founders of Vasundhara Diamond Roof";

  return (
    <section
      id="family"
      aria-labelledby="family-heading"
      className="relative overflow-x-clip"
    >
      <Ground tone={TONE.family} />
      <Motif
        name="bough-dome"
        opacity={0.5}
        sizes="16rem"
        className="-top-6 left-0 hidden w-[11rem] md:block xl:w-[14rem]"
      />
      <Motif
        name="fort-deer"
        opacity={0.55}
        sizes="30rem"
        className="-bottom-2 left-0 hidden w-[20rem] md:block xl:w-[27rem]"
      />
      <Motif
        name="rider"
        opacity={0.5}
        sizes="13rem"
        className="right-0 top-[8%] hidden w-[10rem] lg:block xl:w-[13rem]"
      />
      <Motif
        name="lotus-ledge"
        flip
        opacity={0.5}
        sizes="9rem"
        className="-bottom-2 right-0 w-[6rem] sm:w-[7.5rem] lg:w-[9rem]"
      />

      <div className="relative mx-auto max-w-[84rem] px-5 py-14 sm:px-10 sm:py-20 lg:px-14 lg:py-24 xl:px-20">
        <div className="grid items-center gap-x-14 gap-y-7 lg:grid-cols-[1.45fr_1fr] lg:grid-rows-[auto_auto] lg:gap-y-0">
          {/* Title */}
          <div className="lg:col-start-2 lg:row-start-1 lg:self-end lg:pb-5 lg:pl-4">
            <p className="stamp text-soft">A family legacy</p>
            <h2
              id="family-heading"
              className="font-title mt-4 text-[clamp(1.9rem,1.3rem+2.4vw,3.2rem)] font-medium leading-[1.12] tracking-[-0.015em] text-earth"
            >
              Bound by
              <br />
              More Than Gold
            </h2>
            <span aria-hidden="true" className="mt-6 block h-px w-14 bg-earth/60" />
          </div>

          {/* Photograph */}
          <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <div className="relative border border-gold/50 p-[6px]">
              <Corner className="-left-[3px] -top-[3px]" />
              <Corner className="-right-[3px] -top-[3px]" />
              <Corner className="-bottom-[3px] -left-[3px]" />
              <Corner className="-bottom-[3px] -right-[3px]" />
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-tan">
                <Image
                  src={photo}
                  alt={photoAlt}
                  fill
                  sizes="(min-width: 1280px) 46rem, (min-width: 1024px) 56vw, 100vw"
                  className="object-cover object-[50%_0%]"
                  unoptimized={!canOptimize(photo)}
                />
              </div>
            </div>
          </div>

          {/* The line */}
          <div className="lg:col-start-2 lg:row-start-2 lg:self-start lg:pl-4">
            <p className="font-description max-w-[22ch] text-[1.05rem] leading-[1.55] text-soft sm:text-[1.15rem] lg:mt-1">
              Jewellery that carries our story, your tomorrow.
            </p>
          </div>
        </div>

        {founders.length > 0 && (
          <div className="mt-12 sm:mt-16 lg:mt-20">
            <div className="flex items-center justify-center gap-5">
              <span aria-hidden="true" className="h-px w-10 bg-earth/25 sm:w-16" />
              <h3 className="stamp text-soft">The Founders</h3>
              <span aria-hidden="true" className="h-px w-10 bg-earth/25 sm:w-16" />
            </div>

            <ul className="mx-auto mt-7 grid max-w-[66rem] gap-3.5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
              {founders.map((person) => (
                <li
                  key={person.id ?? person.name}
                  className="relative flex flex-col items-center border border-gold/35 bg-[#fbf3e3]/60 px-5 py-6 text-center"
                >
                  {/* the inner rule */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[3px] border border-gold/20"
                  />
                  <Mark />
                  <h4 className="font-title mt-3.5 text-[1rem] font-medium leading-snug tracking-normal text-earth">
                    {person.name}
                  </h4>
                  {person.role && (
                    <p className="stamp mt-2.5 max-w-[26ch] !text-[0.56rem] !leading-[1.5] text-faint">
                      {person.role}
                    </p>
                  )}
                  <span aria-hidden="true" className="mt-3.5 block h-px w-8 bg-earth/30" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

/* A small square standing on a corner of the frame. */
function Corner({ className }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute h-[6px] w-[6px] border border-gold/60 bg-[#f6ead3] ${className}`}
    />
  );
}

/* The house mark over each name: a four-pointed star, in gold. */
function Mark() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 20 20"
      className="h-4 w-4 text-gold"
    >
      <path
        d="M10 1.5 12.2 7.8 18.5 10 12.2 12.2 10 18.5 7.8 12.2 1.5 10 7.8 7.8Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="1.1" fill="currentColor" />
    </svg>
  );
}
