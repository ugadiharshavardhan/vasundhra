"use client";

import { RevealWords } from "./RevealWords";

import { useEffect, useRef } from "react";
import Link from "next/link";

import { ARCH } from "@/data/collectionArch";
import { Ground, Motif, TONE } from "./Folio";
import { filmSrc } from "@/lib/filmSrc";

const ARCH_CLIP = "vdr-motion-arch";

const CARDS = [
  {
    src: "/our-story/video.mp4",
    poster: "/our-story/web/video-still.webp",
    mediaKey: "bridal",
    label: "Bridal",
    href: "/jewellery?category=bridal",
    alt: "A film of Vasundhara bridal jewellery",
  },
  {
    src: "/our-story/5th.mp4",
    poster: "/our-story/web/5th-still.webp",
    mediaKey: "pret",
    label: "Prêt Luxury",
    href: "/jewellery?category=pret",
    alt: "A film of Vasundhara pret luxury jewellery",
  },
  {
    src: "/our-story/6th.mp4",
    poster: "/our-story/web/6th-still.webp",
    mediaKey: "occasion",
    label: "Occasion",
    href: "/jewellery?category=occasion",
    alt: "A film of Vasundhara occasion jewellery",
  },
];

function MotionCard({ card, index }) {
  return (
    <article
      data-house-reveal="film"
      style={{ "--house-order": index }}
      className="group mx-auto w-full max-w-[23rem] outline-none sm:max-w-none"
    >
      <div className="jewel-light relative aspect-[3/3.7]">
        <div
          className="absolute inset-[9px] overflow-hidden bg-tan"
          style={{ clipPath: `url(#${ARCH_CLIP})` }}
        >
          <video
            data-film-source={card.src}
            poster={card.poster}
            aria-label={card.alt}
            className="h-full w-full object-cover"
            loop
            muted
            playsInline
            preload="none"
          />
        </div>

        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-gold transition-colors duration-500 group-hover:text-earth group-focus-visible:text-earth"
        >
          <path d={ARCH} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path className="house-arch-trace" d={ARCH} pathLength="1" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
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
      </div>

      <h3 className="border-x border-b border-gold/45 pb-4 pt-2 text-center sm:pb-5">
        <Link
          href={card.href}
          className="salon-text-link text-bark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth"
        >
          {card.label} <span aria-hidden="true">↗</span>
        </Link>
      </h3>
    </article>
  );
}

export function JewelsInMotion({ heading = "The art of adornment", settings }) {
  const cards = CARDS.map((card) => ({
    ...card,
    src: settings?.[card.mediaKey + "_video"] || card.src,
    poster: settings?.[card.mediaKey + "_poster"] || card.poster,
  }));
  const gridRef = useRef(null);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof IntersectionObserver !== "function") return;

    const films = [...grid.querySelectorAll("video")];
    const visible = new Set();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let startTimer;

    const refreshPlayback = () => {
      clearTimeout(startTimer);
      const enabled = !reducedMotion.matches && !document.hidden;
      films.forEach((film) => {
        if (!enabled || !visible.has(film)) film.pause();
      });
      if (!enabled || visible.size === 0) return;

      // Let a quick scroll past the section pass before starting the decoders.
      startTimer = setTimeout(() => {
        visible.forEach((film) => {
          if (!film.getAttribute("src")) {
            film.muted = true;
            film.src = filmSrc(film.dataset.filmSource);
          }
          if (film.paused) film.play().catch(() => {});
        });
      }, 150);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, intersectionRatio }) => {
        if (intersectionRatio >= 0.25) visible.add(target);
        else visible.delete(target);
      });
      refreshPlayback();
    }, { threshold: 0.25 });

    films.forEach((film) => observer.observe(film));
    reducedMotion.addEventListener("change", refreshPlayback);
    document.addEventListener("visibilitychange", refreshPlayback);

    return () => {
      observer.disconnect();
      clearTimeout(startTimer);
      reducedMotion.removeEventListener("change", refreshPlayback);
      document.removeEventListener("visibilitychange", refreshPlayback);
      films.forEach((film) => film.pause());
    };
  }, [settings]);

  return (
    <section
      id="in-motion"
      aria-labelledby="in-motion-heading"
      className="relative overflow-x-clip px-4 pb-16 pt-12 sm:px-8 sm:py-20 lg:py-24"
    >
      <Ground tone={TONE.collections} />
      {/* The lady and the peacock's pavilion, one at each margin. They are
          the two halves of the wide garden painting, hung separately
          because that painting carries them at its own outer edges: laid
          across this section whole, both fall on the arches rather than
          beside them. A margin wide enough to hold one only exists past
          about 1400px, so under that the section is left plain, and on a
          phone, where the arches stand one above another, the corner piece
          shows instead. */}
      <Motif
        name="lady-parrot"
        opacity={0.5}
        sizes="13rem"
        className="left-0 top-[16%] hidden w-[10rem] min-[1400px]:block 2xl:w-[13rem]"
      />
      <Motif
        name="peacock-chhatri"
        opacity={0.5}
        sizes="12rem"
        className="right-0 top-[28%] hidden w-[9rem] min-[1400px]:block 2xl:w-[12rem]"
      />
      <Motif
        name="lotus-ledge"
        opacity={0.5}
        sizes="8rem"
        className="-bottom-2 left-0 w-[5.5rem] sm:w-[7rem] lg:hidden"
      />
      <Motif
        name="lotus-ledge"
        flip
        opacity={0.5}
        sizes="8rem"
        className="-bottom-2 right-0 w-[5.5rem] sm:w-[7rem] lg:hidden"
      />

      <div className="relative mx-auto max-w-[84rem]">
        <header data-house-reveal="heading" className="text-center">
          <h2
            id="in-motion-heading"
            className="text-[clamp(2rem,4vw,3.65rem)] leading-[1.05] tracking-[-0.025em]"
          >
            <RevealWords text={heading} />
          </h2>
        </header>

        <div id="jewellery-films" ref={gridRef} className="mt-7 grid gap-9 sm:mt-12 sm:grid-cols-3 sm:gap-5 lg:gap-8">
          {cards.map((card, index) => (
            <MotionCard key={`${card.mediaKey}:${card.src}`} card={card} index={index} />
          ))}
        </div>
      </div>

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
