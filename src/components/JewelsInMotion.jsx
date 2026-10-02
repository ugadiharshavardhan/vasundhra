"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { ARCH } from "./CollectionArches";
import { Ground, Motif, TONE } from "./Folio";
import { filmSrc } from "@/lib/filmSrc";

/* Jewels come to life.
   ══════════════════════════════════════════════════════════════════════

   Three arched cards, each a film from public/our-story, each still until
   it is asked to move:

   - with a mouse, a film plays while the pointer is over its card (or the
     card has keyboard focus) and pauses when it leaves;
   - on a touch screen there is no hover, so the film that is crossing the
     middle of the screen is the one that plays, and the others rest.

   Nothing is fetched until a card is nearly on screen, and then only the
   first frames (preload="metadata"): the web cut from lib/filmSrc.js, never
   the master. The still a card shows is the film's own first moment. The
   films are muted; the site's music, from the header, is the only sound. */

const ARCH_CLIP = "vdr-motion-arch";

const CARDS = [
  {
    src: "/our-story/video.mp4",
    label: "Bridal",
    href: "/jewellery?category=bridal",
    line: "Tradition, reimagined",
    alt: "A film of Vasundhara bridal jewellery",
  },
  {
    src: "/our-story/5th.mp4",
    label: "Prêt Luxury",
    href: "/jewellery?category=pret",
    line: "Subtle. Striking. Yours.",
    alt: "A film of Vasundhara pret luxury jewellery",
  },
  {
    src: "/our-story/6th.mp4",
    label: "Occasion",
    href: "/jewellery?category=occasion",
    line: "For moments that matter",
    alt: "A film of Vasundhara occasion jewellery",
  },
];

function MotionCard({ card }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const load = () => {
    const video = videoRef.current;
    if (video && !video.getAttribute("src")) {
      video.preload = "metadata"; // the still: enough to draw one frame
      video.src = `${filmSrc(card.src)}#t=0.5`;
    }
    return video;
  };

  const play = () => {
    const video = load();
    if (video) video.play().catch(() => {});
  };

  const pause = () => {
    const video = videoRef.current;
    if (video && !video.paused) video.pause();
  };

  useEffect(() => {
    const el = cardRef.current;
    const video = videoRef.current;
    if (!el || !video) return undefined;

    video.muted = true;
    video.defaultMuted = true;

    // fetch the first frames when the card is about to be seen
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load();
          near.disconnect();
        }
      },
      { rootMargin: "300px 0px" }
    );
    near.observe(el);

    // touch screens: the card crossing the middle of the screen plays
    let focus = null;
    const touch = window.matchMedia("(hover: none)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (touch && !reduceMotion) {
      focus = new IntersectionObserver(
        ([entry]) => (entry.isIntersecting && !document.hidden ? play() : pause()),
        { rootMargin: "-38% 0px -38% 0px" }
      );
      focus.observe(el);
    }

    const onVisibility = () => document.hidden && pause();
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      near.disconnect();
      focus?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      video.pause();
    };
    // load/play/pause only touch refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <article
      ref={cardRef}
      tabIndex={0}
      aria-label={`${card.label}: ${card.line}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && play()}
      onPointerLeave={(e) => e.pointerType === "mouse" && pause()}
      onFocus={play}
      onBlur={pause}
      className="group mx-auto w-full max-w-[23rem] outline-none sm:max-w-none"
    >
      <div className="relative aspect-[3/3.7]">
        <div
          className="absolute inset-[9px] overflow-hidden bg-tan"
          style={{ clipPath: `url(#${ARCH_CLIP})` }}
        >
          <video
            ref={videoRef}
            aria-label={card.alt}
            className="h-full w-full object-cover"
            loop
            muted
            playsInline
            preload="none"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
          />
          {/* the play mark, until the film is moving */}
          <span
            aria-hidden="true"
            className={`absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/85 bg-black/10 text-white backdrop-blur-[1px] transition-opacity duration-300 ${
              playing ? "opacity-0" : "opacity-100"
            }`}
          >
            <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
              <path d="M8 5.5v13l10-6.5Z" />
            </svg>
          </span>
        </div>

        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1 1"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible text-gold transition-colors duration-500 group-hover:text-earth group-focus-visible:text-earth"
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
      </div>

      {/* the caption, in the same frame */}
      <div className="border-x border-b border-gold/70 px-4 pb-7 pt-5 text-center">
        <h3 className="stamp !text-[0.7rem] sm:!text-[0.78rem]">{card.label}</h3>
        <span aria-hidden="true" className="mx-auto mt-2.5 block h-px w-8 bg-earth/40" />
        <p className="mt-3 text-[0.95rem] italic leading-snug text-soft">{card.line}</p>
        <Link
          href={card.href}
          className="script group/cta mt-5 inline-flex items-center gap-3 border border-earth/55 px-5 py-2.5 text-[0.68rem] uppercase tracking-[0.18em] text-earth transition-colors duration-300 hover:border-earth hover:bg-earth hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-earth sm:text-[0.72rem]"
        >
          Explore {card.label}
          <svg aria-hidden="true" focusable="false" viewBox="0 0 26 8" className="h-2 w-[22px] transition-transform duration-300 group-hover/cta:translate-x-1 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M0 4h20M16.6 1 20 4l-3.4 3" strokeLinecap="square" />
          </svg>
        </Link>
      </div>
    </article>
  );
}

export function JewelsInMotion() {
  return (
    <section
      id="in-motion"
      aria-labelledby="in-motion-heading"
      className="relative overflow-x-clip px-4 pb-16 pt-6 sm:px-8 sm:pb-20 sm:pt-10 lg:pt-14"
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
        <header className="text-center">
          <p className="stamp flex items-center justify-center gap-4 text-earth">
            <span aria-hidden="true" className="h-px w-8 bg-earth/40 sm:w-12" />
            <span>In motion</span>
            <span aria-hidden="true" className="h-px w-8 bg-earth/40 sm:w-12" />
          </p>
          <h2
            id="in-motion-heading"
            className="mt-4 text-[clamp(1.9rem,1.2rem+2.6vw,3.4rem)] font-medium leading-[1.1] tracking-[-0.015em]"
          >
            Jewels Come to Life
          </h2>
          <p className="mx-auto mt-3 max-w-[52ch] text-[0.85rem] italic text-soft sm:text-[0.95rem]">
            Grace in every movement. Discover our creations through their most natural muse.
          </p>
        </header>

        <div className="mt-9 grid gap-9 sm:mt-12 sm:grid-cols-3 sm:gap-5 lg:gap-8">
          {CARDS.map((card) => (
            <MotionCard key={card.src} card={card} />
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
