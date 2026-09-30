"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";

/* The masthead: the house, filmed.
   ══════════════════════════════════════════════════════════════════════

   One film behind the whole screen — up the steps, through the doors and
   into the salon — with the headline and the one call to action over it.

   What was here before was a page of a sketchbook: the entrance redrawn
   as a pencil sketch, a bough and a peacock in the margins, and the
   house's photographs turning one at a time inside a cusped gold arch.
   All of it is gone, at the user's word: the film says what the drawing
   and the slideshow were both saying, and says it by walking the visitor
   in. Don't rebuild them here.

   Three layers, bottom to top:

   - the poster, which is the film's own first frame. It is the only thing
     rendered on the server, so the masthead is a picture the moment the
     page paints rather than a black rectangle waiting on a video element.
     It also stands alone, and the film never loads at all, for a visitor
     who has asked for less motion.
   - the film, mounted only on the client and faded up when it can play,
     so the swap from poster to film is not a flash. Muted, looping and
     inline: the sound of this site is the music in the header.
   - the scrim, and the words on it. The film is bright, warm and busy in
     its lower half, where the words sit, so they are given a wash to
     stand on rather than a shadow to hide behind.

   `id="top"` is load-bearing: SiteHeader watches for it to decide when it
   is over the masthead and should draw itself transparent, in paper and
   white, instead of on its own sheet. */

/* One film, one file (public/Intro/web, from `npm run films`).

   There were two for a while — a wide one and a smaller one for phones —
   chosen by a media query. Every screen now gets the same file, at the
   master's own 1168x784 and CRF 20, which measures SSIM 0.989 against the
   master: near enough to it to be the best this source can look, and
   1.8MB lighter than serving the master itself.

   That resolution is the ceiling on how sharp the masthead can be. Drawn
   full-bleed it is scaled up to cover the window — about 1.6x on a 1080p
   screen — and no encoding setting adds detail a file does not have. A
   sharper masthead needs the film re-exported at 1920x1080 or larger. */
const FILM = "/Intro/web/hero-bg-v.mp4";
const POSTER = "/Intro/web/hero-bg-v-poster.webp";

const REDUCED = "(prefers-reduced-motion: reduce)";

/* Whether this machine should be given the film at all — a question about
   the machine looking at the page, so it cannot be answered while
   rendering on the server.

   It is a store rather than state set from an effect, for the reason the
   rule against that gives: the answer is available during the first client
   render, so spending a second render to reach it is waste. The server
   snapshot is null — no film — which is also the honest first paint: the
   poster, which is the film's own first frame.

   The query is subscribed to, so a visitor who turns reduced motion on
   while the page is open has the film taken away. Every snapshot is the
   same constant or null, so it is referentially stable, which is what
   useSyncExternalStore requires. */
const subscribeFilm = (onChange) => {
  const q = window.matchMedia(REDUCED);
  q.addEventListener("change", onChange);
  return () => q.removeEventListener("change", onChange);
};
const readFilm = () => (window.matchMedia(REDUCED).matches ? null : FILM);
const readFilmOnServer = () => null;

/* Keeps the film running, and says when it is worth showing.
   ══════════════════════════════════════════════════════════════════════

   A muted autoplaying film is not guaranteed to play, or to keep playing,
   and this one was doing neither reliably. Two separate faults:

   1. Coming back to the home page from another section left the masthead
      frozen. The section is mounted fresh, and the film is served from the
      cache, so it can be ready to play *before* React has attached a
      `canplay` handler to it. That event is then never heard, the element
      is never faded up from `opacity-0`, and what a visitor sees is the
      poster — a still, which reads as a broken film. The cure is to ask
      the element what state it is in at mount instead of only waiting to
      be told, which is what `settle` does on its first call.

   2. It stopped mid-play. A browser pauses a background tab's video and
      does not always start it again; some pause on a network stall rather
      than buffer through it.

   So this watches the states that leave the film stopped and asks it to
   play again — an unrequested `pause`, the tab becoming visible — and only
   while the masthead is on screen. A film playing under the fold is
   battery spent on something nobody is looking at, and a phone that has
   refused to autoplay will often accept a play() once it is in view.

   What it deliberately does NOT do any more is touch `currentTime`. It
   used to seek a hundredth of a second backwards on `stalled`, to shake
   the buffer loose. A seek flushes the decoder, so every one of those was
   a visible hitch — and `stalled` fires readily enough on an ordinary
   connection that the cure looked exactly like the disease: a film
   advancing in jerks rather than running. A stall resolves itself when
   the data arrives; the right thing to do about it is nothing.

   `suspend` is not listened for either. It fires when the browser has
   deliberately stopped fetching because it has enough — the normal end of
   loading, not a fault — and treating it as one meant calling play() on a
   film that was already playing, over and over.

   Every call is guarded. `play()` returns a promise that rejects when the
   browser refuses, and an unhandled rejection in a masthead would be an
   error in the console on every visit. A refusal is not worth reporting:
   the poster is underneath, so the masthead is still a picture. */
/* `onReady` is a state setter, which React keeps stable for the life of
   the component, so it can sit in the dependency list without the effect
   being torn down and rebuilt on every render. */
function useFilmPlayback(film, onReady) {
  const ref = useRef(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || !film) return undefined;

    /* Whether the masthead is on screen. It starts true so the film is
       never held back on a browser without an observer. */
    let onScreen = true;

    const settle = () => {
      /* HAVE_CURRENT_DATA: there is a frame to show. Asked directly, so a
         film that was ready before this effect ran is not waiting on an
         event that has already been and gone. */
      if (video.readyState >= 2) onReady(true);
      if (onScreen && video.paused && !document.hidden) {
        video.play().catch(() => {});
      }
    };

    for (const event of ["canplay", "loadeddata", "playing", "pause"]) {
      video.addEventListener(event, settle);
    }
    document.addEventListener("visibilitychange", settle);

    /* Play only while the masthead is in view, and stop when it is not. */
    let observer;
    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        ([entry]) => {
          onScreen = entry.isIntersecting;
          if (onScreen) settle();
          else if (!video.paused) video.pause();
        },
        { threshold: 0.15 }
      );
      observer.observe(video);
    }

    settle();
    /* One late look, for a slow connection where the first play() can be
       refused before the film has enough of itself to start. */
    const late = setTimeout(settle, 1200);

    return () => {
      clearTimeout(late);
      observer?.disconnect();
      for (const event of ["canplay", "loadeddata", "playing", "pause"]) {
        video.removeEventListener(event, settle);
      }
      document.removeEventListener("visibilitychange", settle);
    };
  }, [film, onReady]);

  return ref;
}

export function Hero() {
  const film = useSyncExternalStore(subscribeFilm, readFilm, readFilmOnServer);
  const [playing, setPlaying] = useState(false);
  const filmRef = useFilmPlayback(film, setPlaying);

  return (
    <section
      id="top"
      data-no-reveal
      aria-label="Vasundhara"
      className="relative isolate -mt-[var(--header-h)] flex min-h-svh items-end overflow-hidden bg-ink"
    >
      {/* ── the film, and its first frame under it ─────────────────── */}
      <Image
        src={POSTER}
        alt="The Vasundhara salon, from its steps to the cases inside"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />

      {film && (
        <video
          ref={filmRef}
          src={film}
          poster={POSTER}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      )}

      {/* ── the wash the words stand on ──────────────────────────────
          Weighted to the foot, where the headline and the link are. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(24,16,10,0.78)_0%,rgba(24,16,10,0.5)_26%,rgba(24,16,10,0.1)_58%,transparent_100%)]"
      />

      {/* And a second, shorter one across the head.

          The masthead runs up under the header, and over the masthead the
          header draws itself transparent, in paper and white (SiteHeader's
          `isHero`). This film opens on a doorway lit in cream and white,
          so the sections were being set in near-white on near-white and
          were all but gone. A drop shadow cannot fix that — a shadow is
          only visible on the pale thing it was supposed to separate from.
          The band is what the header's own colours need to be true.

          It is deeper than the header itself so it has somewhere to fade
          out to, rather than ending on the header's bottom edge. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[calc(var(--header-h)+6rem)] bg-[linear-gradient(to_bottom,rgba(24,16,10,0.82)_0%,rgba(24,16,10,0.72)_30%,rgba(24,16,10,0.4)_62%,transparent_100%)]"
      />

      {/* ── the words ───────────────────────────────────────────────── */}
      {/* On a phone the whole block is drawn smaller — the headline, the
          rule, the link and the ring around its arrow. At the sizes the
          wide screen uses, "Timeless by nature" took nearly half the
          screen and the link sat under it like a second headline, which
          left no film to see. Everything here steps up at sm and again at
          lg; only the phone is quieter. */}
      <div className="relative mx-auto w-full max-w-[100rem] px-6 pb-12 pt-[calc(var(--header-h)+3rem)] sm:px-10 sm:pb-20 lg:pb-[max(5rem,10svh)] lg:pl-[11vw] lg:pr-[12vw]">
        <p className="stamp hero-eyebrow !text-[0.55rem] text-paper/85 sm:!text-[0.68rem]">
          A legacy in every detail
        </p>

        <h1 className="hero-title hero-title-on-film mt-3.5 text-[clamp(1.5rem,6.4vw,2.2rem)] leading-[1.12] sm:mt-6 sm:text-[clamp(2.6rem,6vw,3.6rem)] lg:mt-7 lg:text-[clamp(2.8rem,4.35vw,5rem)]">
          Timeless
          <br />
          by nature
        </h1>

        <Flourish className="mt-5 h-2 w-[3.4rem] text-gold sm:mt-8 sm:h-2.5 sm:w-[4.75rem] lg:mt-9" />

        <Link
          href="/jewellery"
          className="hero-cta group mt-6 inline-flex items-center gap-3 !text-[0.6rem] text-paper transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper sm:mt-9 sm:gap-5 sm:!text-[0.78rem] lg:mt-11"
        >
          <span className="border-b border-paper/55 pb-1 transition-colors group-hover:border-white sm:pb-1.5">
            Explore collections
          </span>
          <span
            aria-hidden="true"
            className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-paper/45 transition-colors duration-300 group-hover:border-paper group-hover:bg-paper group-hover:text-ink sm:h-12 sm:w-12"
          >
            <svg
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 18 10"
              className="h-2 w-[0.85rem] transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:h-2.5 sm:w-[1.1rem]"
            >
              <path d="M0 5h16M12.5 1.5 16 5l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
            </svg>
          </span>
        </Link>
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
