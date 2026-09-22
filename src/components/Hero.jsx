"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

/* Static imports, like the folio plates: the URL carries a hash of the
   file, so a re-drawn sketch is never served from a stale cache. All five
   are built by `npm run folio` (see "masthead sketches" in
   scripts/build-folio-assets.mjs). */
import sketchEntrance from "../../public/miniatures/folio/sketch-entrance.webp";
import sketchFort from "../../public/miniatures/folio/sketch-fort.webp";
import sketchPeacock from "../../public/miniatures/folio/sketch-peacock.webp";
import sketchBough from "../../public/miniatures/folio/sketch-bough.webp";

/* The masthead: a page of a sketchbook, with the house in it.
   ══════════════════════════════════════════════════════════════════════

   Behind: the entrance of the flagship (public/miniatures/hero_bg.png),
   redrawn as a sepia pencil sketch and left faint, dissolving into the
   paper on every side. A fort on its hill, a bough and a peacock on its
   chhatri, redrawn by the same hand, stand in the margins, the way the
   painter of a miniature fills the corners and leaves the middle clear.
   Nothing is laid behind the words: they stand on the paper as ink.

   In front, at the left: the eyebrow, the headline in the serif, a small
   gold rule, two lines of small capitals and the one call to action. At
   the right: the house's own photographs, one at a time, inside a cusped
   arch drawn in gold; four words set down its right side; the SCROLL mark
   under the middle; and the count of the photographs at the lower right.

   On a phone the arch comes between the headline and the rest of the
   words, as every section with a picture beside its words does, and the
   words, the count and the scroll mark in the margins stand down. */

const SLIDES = [
  {
    src: "/photos/web/full/VD_12.03.25_97834R.webp",
    alt: "A bride in the house's temple jewellery, a layered gold necklace over a purple and rose silk saree",
    position: "50% 18%",
  },
  {
    src: "/photos/web/full/VD_12.03.25_98542.webp",
    alt: "A bride in a gold silk saree, wearing layered polki and emerald necklaces",
    position: "50% 16%",
  },
  {
    src: "/photos/web/full/VD_12.03.25_97747R.webp",
    alt: "A bride in a gold choker and long necklace, her hair dressed with a jewelled billai",
    position: "50% 20%",
  },
  {
    src: "/photos/web/full/VD_12.03.25_97147.webp",
    alt: "A bride in a red silk saree, wearing a gold and ruby necklace set with matching bangles",
    position: "50% 14%",
  },
];

/* How long each photograph stands before the next one comes up. */
const HOLD = 6500;

/* The cusped arch, as a fraction of its own box (0 to 1 on both axes), so
   one path both clips the photograph and draws the gold line around it at
   any size. The box is held at the arch's own proportion (ARCH_ASPECT), so
   the curve is never stretched. */
const ARCH_ASPECT = 0.726;
const ARCH_PATH =
  "M0,1 V0.217 C0,0.138 0.25,0.112 0.39,0.072 C0.45,0.055 0.486,0.032 0.5,0 C0.514,0.032 0.55,0.055 0.61,0.072 C0.75,0.112 1,0.138 1,0.217 V1 Z";

const SIDE_WORDS = ["Rare", "Beauty", "Timeless", "Yours"];

const pad = (n) => String(n).padStart(2, "0");

export function Hero() {
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);

  /* The photographs turn on their own, slowly. They hold still while the
     arch is pointed at or focused, while the tab is hidden, and never turn
     at all for a visitor who has asked for less motion. */
  useEffect(() => {
    if (held) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setActive((index) => (index + 1) % SLIDES.length);
    }, HOLD);
    return () => window.clearInterval(timer);
  }, [held]);

  return (
    <section
      id="top"
      aria-label="Vasundhara"
      className="relative isolate -mt-[var(--header-h)] overflow-hidden pt-[var(--header-h)] lg:min-h-svh"
    >
      {/* The clip for the arch, defined once and used by the photograph. */}
      <svg aria-hidden="true" focusable="false" width="0" height="0" className="absolute">
        <defs>
          <clipPath id="hero-arch-clip" clipPathUnits="objectBoundingBox">
            <path d={ARCH_PATH} />
          </clipPath>
        </defs>
      </svg>

      {/* ── the sketches ─────────────────────────────────────────────── */}
      <div aria-hidden="true" data-no-reveal className="pointer-events-none absolute inset-0 -z-10 select-none">
        <Image
          src={sketchEntrance}
          alt=""
          priority
          sizes="(min-width: 1024px) 100vw, 170vw"
          className="hero-sketch hero-sketch-entrance absolute left-1/2 top-[calc(var(--header-h)-1rem)] w-[170%] max-w-none -translate-x-1/2 sm:w-[130%] lg:top-[calc(var(--header-h)-3rem)] lg:w-full"
        />
        <Image
          src={sketchFort}
          alt=""
          sizes="(min-width: 1024px) 34vw, 70vw"
          className="hero-sketch hero-sketch-corner absolute -bottom-[2%] -left-[8%] w-[70%] max-w-none opacity-45 sm:w-[48%] lg:-left-[4%] lg:-bottom-[3%] lg:w-[34%] lg:opacity-60"
        />
        <Image
          src={sketchBough}
          alt=""
          sizes="20vw"
          className="hero-sketch hero-sketch-corner absolute left-[-3%] top-[14%] hidden w-[19%] max-w-none -scale-x-100 opacity-40 lg:block"
        />
        <Image
          src={sketchPeacock}
          alt=""
          sizes="(min-width: 1024px) 14vw, 38vw"
          className="hero-sketch hero-sketch-corner absolute -right-[6%] bottom-[2%] w-[38%] max-w-none opacity-45 sm:w-[26%] lg:-right-[3%] lg:bottom-[9%] lg:w-[13.5%] lg:opacity-65"
        />
      </div>

      {/* ── the words and the arch ───────────────────────────────────────
          One column on a phone, in reading order: the headline, the arch,
          the rest. From lg a two-column grid lifts the headline and the
          rest into the left column, one over the other, and stands the
          arch across both rows on the right. */}
      <div className="relative mx-auto grid w-full max-w-[100rem] grid-cols-1 justify-items-center px-6 pb-20 pt-10 text-center sm:px-10 sm:pt-14 lg:min-h-[calc(100svh-var(--header-h))] lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[1fr_1fr] lg:justify-items-start lg:gap-x-[5vw] lg:pb-[max(4.5rem,9svh)] lg:pl-[11vw] lg:pr-[12vw] lg:pt-[max(1.5rem,4svh)] lg:text-left">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="stamp hero-eyebrow text-earth/90">A legacy in every detail</p>

          <h1 className="hero-title mt-5 text-[clamp(2.05rem,8.6vw,3rem)] leading-[1.1] sm:mt-6 sm:text-[clamp(2.6rem,6vw,3.6rem)] lg:mt-7 lg:text-[clamp(2.8rem,4.35vw,5rem)]">
            Timeless
            <br />
            by nature
          </h1>
        </div>

        {/* The arch. Its height is set from the screen and its width from
            its own proportion, so it fills the height it is given at any
            window and is never stretched. */}
        <div
          className="relative mt-9 w-[min(78vw,21rem)] sm:mt-11 sm:w-[min(58vw,24rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:h-[min(70svh,50rem)] lg:w-auto lg:self-center"
          style={{ aspectRatio: String(ARCH_ASPECT) }}
          onMouseEnter={() => setHeld(true)}
          onMouseLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)}
          onBlur={() => setHeld(false)}
        >
          {/* the photographs, one over another, the active one showing */}
          <div
            data-no-reveal
            className="absolute inset-x-[2.8%] inset-y-[2%] overflow-hidden bg-tan"
            style={{ clipPath: "url(#hero-arch-clip)" }}
          >
            {SLIDES.map((slide, index) => (
              <Image
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="(min-width: 1024px) 36vw, 78vw"
                aria-hidden={index === active ? undefined : "true"}
                className={`hero-slide object-cover transition-[opacity,transform] duration-[1400ms] ease-out motion-reduce:transition-none ${
                  index === active ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"
                }`}
                style={{ objectPosition: slide.position }}
              />
            ))}
          </div>

          {/* the gold line around it */}
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 1 1"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-gold"
          >
            <path d={ARCH_PATH} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </svg>

          {/* four words down its right side, and a small star under them */}
          <div
            aria-hidden="true"
            className="absolute left-full top-[8%] ml-[clamp(1.25rem,2.4vw,2.75rem)] hidden flex-col items-start lg:flex"
          >
            <ul className="stamp space-y-[1.05em] text-[0.7rem] tracking-[0.3em] text-ink/70">
              {SIDE_WORDS.map((word) => (
                <li key={word}>{word}</li>
              ))}
            </ul>
            <Star className="ml-[1.6em] mt-5 h-3 w-3 text-gold" />
          </div>

          {/* which photograph of how many, beside the foot of the arch
              (the corner of the screen belongs to the concierge button) */}
          <p
            aria-hidden="true"
            className="figures script absolute bottom-0 left-full ml-[clamp(1.25rem,2.4vw,2.75rem)] hidden flex-col items-center text-[0.68rem] tracking-[0.12em] text-ink/60 lg:flex"
          >
            <span>{pad(active + 1)}</span>
            <span className="my-2.5 block h-9 w-px bg-ink/35" />
            <span>{pad(SLIDES.length)}</span>
          </p>
        </div>

        <div className="mt-9 flex flex-col items-center sm:mt-11 lg:col-start-1 lg:row-start-2 lg:mt-9 lg:items-start lg:self-start">
          <Flourish className="h-2.5 w-[4.75rem] text-gold" />

          <p className="hero-lede line-clamp-2 mt-7 text-ink/75 lg:mt-8">
            Diamonds for
            <br />
            life&rsquo;s most precious moments
          </p>

          <Link
            href="/jewellery"
            className="hero-cta group mt-9 inline-flex items-center gap-5 text-ink/85 transition-colors hover:text-bark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth lg:mt-12"
          >
            <span className="border-b border-earth/55 pb-1.5 transition-colors group-hover:border-bark">
              Explore collections
            </span>
            <span
              aria-hidden="true"
              className="flex h-12 w-12 flex-none items-center justify-center rounded-full border border-ink/35 transition-colors duration-300 group-hover:border-earth group-hover:bg-earth group-hover:text-paper"
            >
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 18 10"
                className="h-2.5 w-[1.1rem] transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              >
                <path d="M0 5h16M12.5 1.5 16 5l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
              </svg>
            </span>
          </Link>
        </div>
      </div>

      {/* the scroll mark, under the middle of the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[max(1.25rem,2.5svh)] left-1/2 hidden -translate-x-1/2 flex-col items-center lg:flex"
      >
        <span className="hero-scroll-line block h-11 w-px bg-ink/45" />
        <span className="stamp mt-3 text-[0.62rem] tracking-[0.3em] text-ink/70">Scroll</span>
      </div>
    </section>
  );
}

/* A short gold rule with the house lozenge on it, and a point either side. */
function Flourish({ className }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 76 10" className={className} fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M0 5h29M47 5h29" />
      <path d="M38 1.6 41.4 5 38 8.4 34.6 5Z" />
      <circle cx="31.6" cy="5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="44.4" cy="5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* A four-pointed star, the small mark under the side words. */
function Star({ className }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 12 12" className={className} fill="currentColor">
      <path d="M6 0 7 5 12 6 7 7 6 12 5 7 0 6 5 5Z" />
    </svg>
  );
}
