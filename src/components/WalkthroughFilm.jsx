"use client";

import { useEffect, useRef } from "react";

/* The walk up to the salon, played by the reader's scroll.
   ══════════════════════════════════════════════════════════════════════

   The section is taller than the screen and the film is pinned inside it
   (sticky), so scrolling through the section scrubs the film from the
   street door to the top of the stairs, forwards and back.

   What keeps the scrub quick:
     • The file is re-encoded with a keyframe every four frames and no
       B-frames, so any seek decodes at most three frames.
     • The whole file (under 5 MB) is fetched into memory and played from a
       blob URL, so a seek never waits on the network.
     • The playhead eases toward the scroll position on animation frames
       and a new seek is only issued once the last one has landed, so fast
       scrolling never queues up a backlog of seeks.

   The scroll position is also written to --p (0 to 1) on the section, which
   drives the progress rule and fades the hint out.

   With reduced motion there is no pinning and no scrub: the film sits in
   the page as an ordinary video with its controls. */

const SRC = "/experience/walkthrough.mp4";
const POSTER = "/experience/walkthrough-poster.webp";

// Share of the remaining distance the playhead covers each frame: high
// enough to feel tied to the scroll, low enough to smooth a wheel's steps.
const EASE = 0.7;

export function WalkthroughFilm() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const pinRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return undefined;

    video.muted = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section.style.setProperty("--p", "1");
      video.controls = true;
      video.src = SRC;
      return undefined;
    }

    let cancelled = false;
    let objectUrl = null;
    let raf = 0;
    let duration = 0;
    let target = 0;
    let current = 0;

    const tick = () => {
      raf = 0;
      const gap = target - current;
      current = Math.abs(gap) < 0.005 ? target : current + gap * EASE;

      if (duration && !video.seeking && Math.abs(video.currentTime - current) > 0.01) {
        video.currentTime = current;
      }
      if (current !== target || video.seeking) raf = requestAnimationFrame(tick);
    };

    /* 0 when the pin takes hold, 1 when it lets go: the pinned box starts
       at its sticky offset below the header and travels the section's
       height less its own. */
    const measure = () => {
      const rect = section.getBoundingClientRect();
      const pin = pinRef.current;
      const top = pin ? parseFloat(getComputedStyle(pin).top) || 0 : 0;
      const run = rect.height - (pin ? pin.offsetHeight : window.innerHeight);
      const p = run > 0 ? Math.min(1, Math.max(0, (top - rect.top) / run)) : 0;

      section.style.setProperty("--p", p.toFixed(4));
      // stop a hair short of the end, where some browsers show a blank frame
      target = p * Math.max(0, duration - 0.05);
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMetadata = () => {
      duration = video.duration || 0;
      // iOS only paints a seeked frame once the video has played, so it is
      // played and stopped at once (muted, so it is allowed)
      const attempt = video.play();
      if (attempt) {
        attempt
          .then(() => {
            video.pause();
            measure();
          })
          .catch(measure);
      } else {
        measure();
      }
    };

    video.addEventListener("loadedmetadata", onMetadata);

    fetch(SRC)
      .then((response) => (response.ok ? response.blob() : Promise.reject(response)))
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        video.src = objectUrl;
      })
      .catch(() => {
        // fall back to streaming it; seeks are slower but still work
        if (!cancelled) video.src = SRC;
      });

    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      video.removeEventListener("loadedmetadata", onMetadata);
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-no-reveal
      aria-labelledby="walkthrough-heading"
      className="relative h-[165vh] bg-paper motion-reduce:h-auto"
      style={{ "--p": 0 }}
    >
      {/* pinned under the fixed header, so the heading never slides
          beneath it when the header comes back on a scroll up */}
      <div ref={pinRef} className="sticky top-[var(--header-h)] flex h-[calc(100svh-var(--header-h))] flex-col justify-center motion-reduce:static motion-reduce:h-auto motion-reduce:py-12">
        <div className="mx-auto w-full max-w-[78rem] px-4 sm:px-8 lg:px-10">
          {/* One column for the heading, the frame and the rule, so they
              share a left edge. From sm it is as wide as the page, unless
              a 16:9 frame that wide would be taller than 58% of the
              screen; then it narrows, so everything fits in the pin. */}
          <div className="mx-auto w-full sm:w-[min(100%,calc(58svh*16/9))]">
            <p className="stamp text-faint">A walk through</p>
            <h2
              id="walkthrough-heading"
              className="mt-2.5 text-section leading-[1.1] text-earth"
            >
              Up the stairs to the salon
            </h2>

            {/* 4:5 on a phone, where a 16:9 strip would leave most of the
                screen empty; the stairs are centred, so the crop keeps
                them. */}
            <div className="relative mt-5 aspect-[4/5] max-h-[60svh] w-full overflow-hidden bg-tan ring-1 ring-gold/40 sm:mt-7 sm:aspect-video sm:max-h-none">
              <video
                ref={videoRef}
                poster={POSTER}
                muted
                playsInline
                preload="auto"
                aria-label="A walk up the stairs of the Vasundhara salon, past framed portraits of brides"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>

            {/* how far up the stairs the reader is */}
            <div className="mt-4 sm:mt-5">
              <div className="h-px w-full bg-hairline">
                <div
                  className="h-px origin-left bg-earth"
                  style={{ transform: "scaleX(var(--p))" }}
                />
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-4">
                <span className="stamp text-faint">The door</span>
                <span
                  aria-hidden="true"
                  className="script hidden text-sm text-soft motion-reduce:hidden sm:inline"
                  style={{ opacity: "calc(1 - var(--p) * 6)" }}
                >
                  Scroll to climb the stairs
                </span>
                <span className="stamp text-faint">The salon</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
