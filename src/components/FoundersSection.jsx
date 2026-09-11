import Image from "next/image";

import { ARCH } from "./CollectionArches";
import { Crest } from "./Logo";
import { canOptimize } from "@/lib/imageUrl";

/* The founders.
   ══════════════════════════════════════════════════════════════════════

   This was a ledger: one row per person, the rank squeezed into a narrow
   column that broke "Executive Director" over two lines, the name in the
   middle and the biography pushed to the far right, with most of each row
   empty between them. Four people read as four lines of a table.

   Each founder is a sheet now, two to a row — the raised `leaf` the plate
   index uses, with the site's double rule drawn as a hairline border and a
   second hairline inset inside it. The portrait stands in the arch the house
   uses wherever it frames a photograph (the arcade on the home page, the
   plate beside the house's own story), inside the same double rule.

   No portraits have been supplied. An empty arch holds the house crest, the
   way a family gallery hangs its seal in a frame still waiting for its
   sitter, and it does not pretend to be anyone. Give a founder an `image`
   in the dashboard and that arch takes the photograph instead, with no
   change here.

   There are no numbers on the sheets. The four offices are not a sequence,
   and 01–04 said they were; the order is the dashboard's `sort_order`. */

const ARCH_CLIP = "vdr-founder-arch";

export function FoundersSection({ founders, index }) {
  if (!founders?.length) return null;

  return (
    <section
      id="founders"
      aria-labelledby="founders-heading"
      className="relative border-b border-hairline bg-paper"
    >
      <div className="mx-auto max-w-[84rem] px-4 py-14 sm:px-8 sm:py-18 md:py-24 lg:px-10">
        <div className="max-w-[48rem]">
          <p className="stamp text-faint">
            {index ? `${index}. The Founders` : "The Founders"}
          </p>
          <h2
            id="founders-heading"
            className="mt-4 max-w-[20ch] text-section leading-[1.1] sm:mt-6"
          >
            The People the House Answers To
          </h2>
          <p className="prose-line mt-4 text-soft sm:mt-6 max-w-[54ch]">
            Four offices (commerce, brand, operations and design) held by
            the people who run the house rather than by anyone appointed to
            represent it. A piece brought back years later is recognised by
            one of them.
          </p>
        </div>

        <ul className="mt-10 grid gap-5 sm:gap-6 md:grid-cols-2 lg:mt-14 lg:gap-8">
          {founders.map((person) => (
            <li
              key={person.name}
              className="relative overflow-hidden flex items-start sm:items-center gap-5 sm:gap-7 border border-gold/35 p-5 sm:p-7 shadow-[0_4px_24px_rgba(0,0,0,0.02)] transition-all hover:border-earth/60 hover:shadow-md bg-cover bg-center"
              style={{
                backgroundImage: "url('/miniatures/founders.jpg')",
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              {/* Parchment wash so the miniature art shows through while keeping the founder details easily readable */}
              <div className="absolute inset-0 bg-[#fdfbf6]/82 backdrop-blur-[1px] pointer-events-none" />

              <div className="relative z-10 flex items-start sm:items-center gap-5 sm:gap-7 w-full">
                <Portrait person={person} />

                <div className="min-w-0 flex-1">
                  <h3 className="text-title leading-tight text-ink font-medium">{person.name}</h3>
                  {person.role && (
                    <p className="script mt-1.5 text-earth">{person.role}</p>
                  )}
                  {person.rank && (
                    <p className="font-mono text-[0.68rem] tracking-wider uppercase mt-0.5 text-faint">{person.rank}</p>
                  )}
                  <span
                    aria-hidden="true"
                    className="mt-3.5 block h-px w-10 bg-earth/30"
                  />
                  {person.body && (
                    <p className="prose-line mt-3 text-sm text-soft leading-relaxed">
                      {person.body}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* one clip for every arch on the page */}
      <svg
        aria-hidden="true"
        focusable="false"
        className="absolute h-0 w-0 overflow-hidden"
      >
        <defs>
          <clipPath id={ARCH_CLIP} clipPathUnits="objectBoundingBox">
            <path d={ARCH} />
          </clipPath>
        </defs>
      </svg>
    </section>
  );
}

/* The arch, its photograph or seal, and the double rule round it — the
   same construction as the plate in House.jsx: the picture inset so both
   rules stand off it, the outer rule on the box, the hairline on a box of
   its own a few pixels in. */
function Portrait({ person }) {
  return (
    <div className="relative aspect-[2/3] w-[5.5rem] shrink-0 sm:w-28 lg:w-32">
      <div
        className="absolute inset-[7px] overflow-hidden bg-tan"
        style={{ clipPath: `url(#${ARCH_CLIP})` }}
      >
        {person.image ? (
          <Image
            src={person.image}
            alt={person.alt ?? person.name}
            fill
            sizes="(min-width: 1024px) 8rem, 7rem"
            className="object-cover"
            unoptimized={!canOptimize(person.image)}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_50%_58%,var(--color-leaf),var(--color-tan)_72%)] pt-[18%]">
            <Crest title="" className="h-[42%] w-auto text-earth/35" />
          </div>
        )}
      </div>

      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible text-earth/65"
      >
        <path
          d={ARCH}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute inset-[4px]">
        <svg
          focusable="false"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible text-earth/35"
        >
          <path
            d={ARCH}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
}
