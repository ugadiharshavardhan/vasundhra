"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { filmSrc } from "@/lib/filmSrc";

import wall from "../../public/miniatures/folio/wall.webp";
import ARCHES from "../../public/miniatures/folio/arches.json";
import ARCHES_MOBILE from "../../public/miniatures/folio/arches-mobile.json";

/* The garden wall: three arches, a film playing in each.
   ══════════════════════════════════════════════════════════════════════

   A painted wall of three cusped arches looking out over a lake, and in
   each opening a film from the house. The openings are not traced here:
   the folio build reads them out of the painting itself (see archWindows in
   scripts/build-folio-assets.mjs) and writes the wall, the mask the films
   are cut with, and the box each one sits in, which is what arches.json
   holds. Replace the painting and all three follow it; nothing in this file
   needs to know the shape of an arch. Nor does anything need running by
   hand: `npm run dev` watches public/miniatures and re-reads the wall when
   the painting under it changes.

   ── what is the section and what is its frame ────────────────────────
   The films are the section; the wall is what they are set in. What keeps
   it that way is the build's trim: the wall is cut down to the arcade, so
   the arches fill the screen the section takes rather than sitting in the
   middle of it with the painting's own margins either side.

   The wall itself is hung as it was drawn — no wash over it, no colour
   drawn out of it. A painting bright enough to pull the eye off the films
   would want one, and an earlier one here did; this one is pale gold on
   cream and quieter than anything a wash would make of it. If the painting
   is ever replaced by a loud one, that is the knob to reach for, and the
   fade belongs here on the wall rather than anywhere near the films.

   ── the films ────────────────────────────────────────────────────────
   They run on their own, muted and looping, with nothing to operate: the
   wall is a moving painting, not three things a visitor is asked to start.
   The sound of this site is the music in the header, under the visitor's
   own control, and a film that brought its own would play over it.

   What plays is never the master. The masters are 1080x1920 at 14.5Mbit/s
   and 45MB each, and this is the second section on the page, so all three
   began fetching while the masthead was still being read: 137MB, and three
   1080x1920 decodes running side by side behind everything else. An arch is
   little more than 400px wide. lib/filmSrc.js names the web cut instead —
   720 wide on a desktop, 540 below md, silent, about 3MB — so the wall costs
   a tenth of a megabyte for every one it used to.

   On top of that they are handled the way the House's film is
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

/* The three openings together, from the desktop wall (a raster mask, read
   out of that painting by the folio build — see archWindows in
   scripts/build-folio-assets.mjs). */
const WALL_MASK = "url(/miniatures/folio/arches.png)";

/* Below md the wall is not that painting but a second one, drawn for a
   phone: the same three arches stacked one under another instead of stood
   side by side, so a narrow screen still shows each opening at a useful
   size. This painting is one soft wash throughout — gold on cream, with
   next to no colour or tone to tell the carved frame from the sky it
   frames — so the build finds its openings by texture instead of colour
   (see mobileArchWindows in scripts/build-folio-assets.mjs): the frame is
   carved in relief and the trees are drawn in fine strokes, both with real
   local contrast, while the sky each one frames is close to flat. */
const MOBILE_WALL = { src: "/miniatures/ourstory-mobile.png", width: 793, height: 1983 };
const MOBILE_WALL_MASK = "url(/miniatures/folio/arches-mobile.png)";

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

    /* The wall is the second section, so it is within the observer's reach
       before a visitor has scrolled at all, and three films would begin
       fetching while the masthead was still painting — competing for the
       connection with the one image on the screen and the fonts the
       headline is set in. Nothing above the fold depends on them, and a
       film nobody has scrolled to yet can wait for the page to finish
       arriving. After that this gate is open for good and the observer
       alone decides. */
    let mayFetch = document.readyState === "complete";

    const sync = () => {
      films.forEach((video) => {
        if (onScreen.has(video) && !document.hidden && !reduceMotion) {
          if (!video.getAttribute("src")) {
            if (!mayFetch) return;
            // what is fetched is the web cut for this screen, not the master
            video.src = filmSrc(video.dataset.film);
          }
          video.play().catch(() => {});
        } else if (!video.paused) {
          video.pause();
        }
      });
    };

    const open = () => {
      mayFetch = true;
      sync();
    };
    if (!mayFetch) window.addEventListener("load", open, { once: true });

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
      window.removeEventListener("load", open);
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
        {/* The wall. Below md it is the painting drawn for a phone, three
            arches stacked one under another; from md it is the desktop
            mural, the same three stood side by side over the lake. Either
            way it is a wash rather than a painting, so the films set in it
            are the only strong colour on the screen, and it is shown whole,
            head and foot: both finish themselves, an ornamental band above
            and the floor the arcade stands on below, so nothing here needs
            fading into the parchment it sits on. */}
        <Image
          src={MOBILE_WALL.src}
          alt=""
          aria-hidden="true"
          data-no-reveal
          width={MOBILE_WALL.width}
          height={MOBILE_WALL.height}
          sizes="(min-width: 768px) 1px, 100vw"
          className="h-auto w-full select-none md:hidden"
        />
        <Image
          src={wall}
          alt=""
          aria-hidden="true"
          data-no-reveal
          sizes="100vw"
          className="hidden h-auto w-full select-none md:block"
        />

        {/* The films: cut together out of whichever wall is showing, by its
            own mask, and positioned in the boxes read off that same mask —
            so the shape a video is clipped to and the box it is placed in
            can never drift apart. Nothing here is clickable, so the layer
            stays out of the way of the pointer. */}
        <div
          style={{ "--wall-mask": WALL_MASK, "--mobile-wall-mask": MOBILE_WALL_MASK }}
          className="pointer-events-none absolute inset-0 [-webkit-mask-image:var(--mobile-wall-mask)] [-webkit-mask-size:100%_100%] [mask-image:var(--mobile-wall-mask)] [mask-size:100%_100%] md:[-webkit-mask-image:var(--wall-mask)] md:[mask-image:var(--wall-mask)]"
        >
          {FILMS.map((film, i) => {
            const mobileBox = ARCHES_MOBILE.boxes[i];
            const box = ARCHES.boxes[i];
            return (
              <div
                key={film.src}
                style={{
                  "--ml": `${mobileBox.left}%`,
                  "--mt": `${mobileBox.top}%`,
                  "--mw": `${mobileBox.width}%`,
                  "--mh": `${mobileBox.height}%`,
                  "--l": `${box.left}%`,
                  "--t": `${box.top}%`,
                  "--w": `${box.width}%`,
                  "--h": `${box.height}%`,
                }}
                className="absolute left-[var(--ml)] top-[var(--mt)] h-[var(--mh)] w-[var(--mw)] md:left-[var(--l)] md:top-[var(--t)] md:h-[var(--h)] md:w-[var(--w)]"
              >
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
