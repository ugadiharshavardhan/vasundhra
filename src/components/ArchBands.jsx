import Image from "next/image";
import Link from "next/link";

import { ARCH } from "./CollectionArches";
import { Ghost, GoldRule, Ground, Plate } from "./Folio";

const ARCH_CLIP = "vdr-band-arch";

// The footer's own parchment, so the bands and the foot of the page are one paper.
const TONE = "#e6d4b5";

const BANDS = [
  {
    id: "jewellery",
    stamp: "Jewellery",
    title: "Heirlooms for every day",
    line: "Everyday gold and occasion pieces, made to outlive the season.",
    cta: "See the jewellery",
    href: "/jewellery",
    image: "/photos/web/full/VD_12.03.25_96666.webp",
    alt: "A hennaed hand wearing a gold and gemstone ring and carved gold bangles",
    position: "50% 45%",
    art: { ghost: "fort", accent: "bough" },
  },
  {
    id: "wedding",
    stamp: "Wedding",
    title: "Made for the vows",
    line: "Bridal and engagement jewellery for the days you will retell.",
    cta: "See the wedding edit",
    href: "/wedding",
    image: "/photos/web/full/VD_12.03.25_98283R.webp",
    alt: "A bride in a purple silk saree wearing layered temple gold necklaces",
    position: "47% 40%",
    art: { plate: "arcade-lady", accent: "flowers-left" },
  },
  {
    id: "our-story",
    stamp: "Our story",
    title: "The house behind the jewellery",
    line: "How every piece here is made to be reset, not replaced.",
    cta: "Read our story",
    href: "/our-story",
    image: "/photos/web/full/VD_12.03.25_98071R.webp",
    alt: "A woman in heritage gold jewellery holding a pink lotus to her face",
    position: "50% 30%",
    art: { plate: "garden-pavilion", accent: "lotuses" },
  },
];

function Arrow({ className = "" }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 26 8" className={className}>
      <path
        d="M0 4h20M16.6 1 20 4l-3.4 3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="square"
      />
    </svg>
  );
}

function ArchFrame({ band }) {
  return (
    <Link
      href={band.href}
      aria-label={band.cta}
      tabIndex={-1}
      className="group relative mx-auto block aspect-[3/4] w-full max-w-[19rem] sm:max-w-[22rem] lg:max-w-[25rem]"
    >
      <div
        className="absolute inset-[9px] overflow-hidden bg-tan"
        style={{ clipPath: `url(#${ARCH_CLIP})` }}
      >
        <Image
          src={band.image}
          alt={band.alt}
          fill
          sizes="(min-width: 1024px) 25rem, (min-width: 640px) 22rem, 80vw"
          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          style={{ objectPosition: band.position }}
        />
      </div>
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full overflow-visible text-gold transition-colors duration-500 group-hover:text-earth"
      >
        <path d={ARCH} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div aria-hidden="true" className="pointer-events-none absolute inset-[5px]">
        <svg
          focusable="false"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible text-gold/60"
        >
          <path d={ARCH} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </Link>
  );
}

/* The painting is a ghost on the side the arch leaves empty: drained and
   faint like the fort under the stores, feathered out on every edge so it
   sinks into the paper rather than sitting on it. */
const SCENE_OPACITY = 0.18;
const ACCENT_OPACITY = 0.2;

function BandArt({ art, side }) {
  const right = side === "right";
  const fade = `radial-gradient(ellipse 70% 62% at ${right ? "62%" : "38%"} 55%, #000 30%, transparent 78%)`;

  return (
    <>
      {art.ghost ? (
        <Ghost
          name={art.ghost}
          opacity={SCENE_OPACITY}
          sizes="(min-width: 1024px) 38rem, 20rem"
          className={`bottom-[6%] w-[20rem] sm:w-[28rem] lg:w-[38rem] ${
            right ? "-right-10 lg:right-[-1rem]" : "-left-10 lg:left-[-1rem]"
          }`}
        />
      ) : (
        <Plate
          name={art.plate}
          sizes="(min-width: 1024px) 26rem, 12rem"
          className={`folio-ghost top-1/2 h-[62%] w-auto -translate-y-1/2 lg:h-[92%] ${
            right ? "right-[-3rem] lg:right-[-1rem]" : "left-[-3rem] lg:left-[-1rem]"
          }`}
          style={{ "--ghost": SCENE_OPACITY, WebkitMaskImage: fade, maskImage: fade }}
        />
      )}
      <Ghost
        name={art.accent}
        opacity={ACCENT_OPACITY}
        flip={!right}
        sizes="16rem"
        className={`top-[4%] hidden w-[11rem] lg:block xl:w-[13rem] ${
          right ? "left-[1%]" : "right-[1%]"
        }`}
      />
    </>
  );
}

/* Below lg the band reads title, photograph, then the line and the link.
   From lg the arch takes one column across both rows and the words the other,
   swapping sides band to band. */
function Band({ band, index }) {
  const archLeft = index % 2 === 0;
  const words = `lg:w-full lg:max-w-[24rem] ${archLeft ? "lg:col-start-2" : "lg:col-start-1 lg:justify-self-end"}`;
  const arch = archLeft ? "lg:col-start-1" : "lg:col-start-2";

  return (
    <article
      aria-labelledby={`band-${band.id}`}
      className="relative py-12 sm:py-16 lg:py-20"
    >
      <BandArt art={band.art} side={archLeft ? "right" : "left"} />

      <div className="relative mx-auto flex max-w-[72rem] flex-col items-center px-4 sm:px-8 lg:grid lg:grid-cols-2 lg:grid-rows-[1fr_1fr] lg:items-stretch lg:gap-x-20 lg:px-10">
        <header className={`text-center lg:row-start-1 lg:self-end lg:text-left ${words}`}>
          <p className="stamp flex items-center justify-center gap-3 text-faint lg:justify-start">
            <span aria-hidden="true" className="h-px w-8 bg-earth/40" />
            <span>{band.stamp}</span>
          </p>
          <h3
            id={`band-${band.id}`}
            className="mt-3 font-display text-section leading-tight text-earth"
          >
            {band.title}
          </h3>
        </header>

        <div className={`mt-7 w-full lg:row-span-2 lg:row-start-1 lg:mt-0 lg:self-center ${arch}`}>
          <ArchFrame band={band} />
        </div>

        <div className={`mt-7 text-center lg:row-start-2 lg:mt-5 lg:self-start lg:text-left ${words}`}>
          <p className="prose-line line-clamp-2 mx-auto max-w-[40ch] text-sm text-soft lg:mx-0">
            {band.line}
          </p>
          <Link
            href={band.href}
            className="script group mt-6 inline-flex items-center gap-2.5 border border-earth/55 px-5 py-2.5 text-xs text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:px-7 sm:py-3 sm:text-sm"
          >
            {band.cta}
            <Arrow className="h-2 w-[26px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ArchBands() {
  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="relative overflow-x-clip pt-16 pb-6 sm:pt-20"
    >
      <Ground tone={TONE} />

      <div className="relative mx-auto max-w-2xl px-4 text-center">
        <p className="stamp text-faint">Our Collections</p>
        <h2
          id="collections-heading"
          className="mt-3 font-display text-section leading-tight text-earth"
        >
          Stories in Every Ornament
        </h2>
        <GoldRule className="mx-auto mt-2.5 h-2 w-24 opacity-80" />
      </div>

      {BANDS.map((band, i) => (
        <Band key={band.id} band={band} index={i} />
      ))}

      <svg aria-hidden="true" focusable="false" className="absolute h-0 w-0 overflow-hidden">
        <defs>
          <clipPath id={ARCH_CLIP} clipPathUnits="objectBoundingBox">
            <path d={ARCH} />
          </clipPath>
        </defs>
      </svg>
    </section>
  );
}
