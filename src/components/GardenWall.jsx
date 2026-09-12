"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import mural from "../../public/miniatures/ourstorybg.png";
import archView from "../../public/miniatures/folio/arch-view.webp";
import ARCHES from "../../public/miniatures/folio/arches.json";

/* The garden wall: three arches, a film playing in each.
   ══════════════════════════════════════════════════════════════════════

   A painted wall of three cusped arches looking out over a lake, and in
   each opening a film from the house. The openings are not traced here:
   npm run folio reads them out of the painting itself (see archWindows in
   scripts/build-folio-assets.mjs) and writes the mask the films are cut
   with beside the box each one sits in, which is what arches.json holds.
   Replace the painting and both follow it; nothing in this file needs to
   know the shape of an arch.

   ── the films ────────────────────────────────────────────────────────
   They run on their own, muted and looping, with nothing to operate: the
   wall is a moving painting, not three things a visitor is asked to start.
   The sound of this site is the music in the header, under the visitor's
   own control, and a film that brought its own would play over it.

   They are also 45MB each, so they are handled the way the House's film is
   (components/StoryFilm.jsx): no src at all until the wall is nearly on
   screen, and paused again the moment it leaves or the tab is hidden. A
   visitor who never reaches this section never pays for it, and one who
   scrolls past does not leave three films decoding out of sight.

   Each opening shows the painting until its film has a frame to show, then
   fades to it — the painting is the poster, so there is no still to keep in
   step with it. Where a visitor has asked for less motion the films never
   start, and the painting is all there is.

   ── the black at the end ─────────────────────────────────────────────
   All three films fade out before they stop: a second and a half of black
   on two of them, nearly two and a half on the third. Looped, that black
   is not a tail, it is a hole that opens in the wall every twenty seconds.

   So the wrap is taken early. Rather than three trim points written down
   here, which would be wrong the first time a film is replaced, each one
   finds its own: in its last quarter the frame is sampled four times a
   second into a 16px canvas, and when one comes back black the film goes
   back to the start and remembers where that was. From the second time
   round it wraps on that mark and the black is never seen again. A film
   that does not fade out is never sampled at all — the run is over before
   anything comes back black — and the loop attribute still stands behind
   all of it. */

const FILMS = [
  { src: "/our-story/video.mp4", label: "A film from the Vasundhara workshop" },
  { src: "/our-story/5th.mp4", label: "A film from the Vasundhara house" },
  { src: "/our-story/6th.mp4", label: "A film from the Vasundhara atelier" },
];

const BLACK = 8; // mean brightness, out of 255, at which a frame is the fade-out
const TAIL = 0.72; // the part of a film in which a black frame means the end

/* The three openings together, and one of them on its own. */
const WALL_MASK = "url(/miniatures/folio/arches.png)";
const ARCH_MASK = "url(/miniatures/folio/arch.png)";

export function GardenWall() {
  const videos = useRef([]);
  const [ready, setReady] = useState(() => FILMS.map(() => false));

  useEffect(() => {
    const films = videos.current.filter(Boolean);
    if (!films.length) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onScreen = new Set();

    /* Where each film's fade-out begins, once it has been seen once. */
    const wrapAt = new WeakMap();
    const swatch = document.createElement("canvas");
    swatch.width = 16;
    swatch.height = 16;
    const ctx = swatch.getContext("2d", { willReadFrequently: true });

    const isBlack = (video) => {
      try {
        ctx.drawImage(video, 0, 0, 16, 16);
        const pixels = ctx.getImageData(0, 0, 16, 16).data;
        let sum = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          sum += 0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2];
        }
        return sum / 256 < BLACK;
      } catch {
        return false; // a frame that cannot be read is not a black one
      }
    };

    const watch = setInterval(() => {
      films.forEach((video) => {
        if (video.paused || !video.duration || !Number.isFinite(video.duration)) return;

        const mark = wrapAt.get(video);
        if (mark !== undefined) {
          if (video.currentTime >= mark) video.currentTime = 0;
          return;
        }

        // only the tail is looked at: a dark shot earlier is a shot, not the end
        if (video.readyState < 2 || video.currentTime < video.duration * TAIL) return;
        if (!isBlack(video)) return;
        // back off by more than the sampling gap, or the wrap itself can
        // land a frame or two inside the black it is there to skip
        wrapAt.set(video, Math.max(0.5, video.currentTime - 0.7));
        video.currentTime = 0;
      });
    }, 250);

    const sync = () => {
      films.forEach((video) => {
        if (onScreen.has(video) && !document.hidden && !reduceMotion) {
          // the file is not fetched until the wall is nearly in view
          if (!video.getAttribute("src")) video.src = video.dataset.film;
          video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) onScreen.add(entry.target);
          else onScreen.delete(entry.target);
        });
        sync();
      },
      { rootMargin: "150px 0px" },
    );
    films.forEach((video) => observer.observe(video));
    document.addEventListener("visibilitychange", sync);

    return () => {
      clearInterval(watch);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      films.forEach((video) => video.pause());
    };
  }, []);

  return (
    <section
      id="garden"
      aria-label="Films from the house"
      className="relative overflow-x-clip py-12 sm:py-16 lg:py-14"
    >
      <div className="relative">
        {/* The painting, at its own proportion and the width of the page.
            Its head and foot fade a long way into the parchment: the wall
            has a painting above it and another below, and at a short fade
            the three met on two ruled lines. */}
        <Image
          src={mural}
          alt=""
          aria-hidden="true"
          data-no-reveal
          sizes="100vw"
          className="h-auto w-full select-none [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_85%,transparent)] [mask-image:linear-gradient(to_bottom,transparent,#000_12%,#000_85%,transparent)]"
        />

        {/* The films: over the painting and cut to its three openings from
            md up, a column under it below that. Nothing here is clickable,
            so the layer stays out of the way of the pointer. */}
        <div
          style={{ "--wall-mask": WALL_MASK }}
          className="pointer-events-none mt-9 flex flex-col items-center gap-9 sm:mt-11 sm:gap-11 md:absolute md:inset-0 md:mt-0 md:block md:gap-0 md:[-webkit-mask-image:var(--wall-mask)] md:[-webkit-mask-size:100%_100%] md:[mask-image:var(--wall-mask)] md:[mask-size:100%_100%]"
        >
          {FILMS.map((film, i) => {
            const box = ARCHES.boxes[i];
            return (
              <div
                key={film.src}
                style={{
                  "--l": `${box.left}%`,
                  "--t": `${box.top}%`,
                  "--w": `${box.width}%`,
                  "--h": `${box.height}%`,
                  "--arch-mask": ARCH_MASK,
                  "--arch": `${ARCHES.one.width} / ${ARCHES.one.height}`,
                }}
                className="relative aspect-[var(--arch)] w-[70%] max-w-[19rem] [-webkit-mask-image:var(--arch-mask)] [-webkit-mask-size:100%_100%] [mask-image:var(--arch-mask)] [mask-size:100%_100%] md:absolute md:left-[var(--l)] md:top-[var(--t)] md:aspect-auto md:h-[var(--h)] md:w-[var(--w)] md:max-w-none md:[-webkit-mask-image:none] md:[mask-image:none]"
              >
                {/* Below md the wall is not behind the film, so the film
                    carries the painting's own opening with it: the same
                    landscape waits in it as waits in the wall. */}
                <Image
                  src={archView}
                  alt=""
                  aria-hidden="true"
                  data-no-reveal
                  sizes="(min-width: 768px) 1px, 70vw"
                  className="absolute inset-0 h-full w-full select-none object-cover md:hidden"
                />

                <video
                  ref={(node) => {
                    videos.current[i] = node;
                  }}
                  data-film={film.src}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
                    ready[i] ? "opacity-100" : "opacity-0"
                  }`}
                  loop
                  muted
                  playsInline
                  preload="none"
                  aria-label={film.label}
                  onLoadedData={() =>
                    setReady((was) => (was[i] ? was : was.map((v, k) => (k === i ? true : v))))
                  }
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
