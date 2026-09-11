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
    <section aria-labelledby="walkthrough-heading" className="bg-paper">
      {/* The heading scrolls past in the ordinary way rather than being
          pinned, so the film has the whole screen under the header. */}
      <div className="mx-auto w-full max-w-[78rem] px-4 pb-5 pt-6 sm:px-8 sm:pb-7 sm:pt-8 lg:px-10">
        <p className="stamp text-faint">A walk through</p>
        <h2
          id="walkthrough-heading"
          className="mt-2.5 text-section leading-[1.1] text-earth"
        >
          Up the stairs to the salon
        </h2>
      </div>

      {/* the scroll track: its height is how long the scrub lasts */}
      <div
        ref={sectionRef}
        data-no-reveal
        className="relative h-[165vh] motion-reduce:h-auto"
        style={{ "--p": 0 }}
      >
        {/* Pinned to the top of the screen, the whole screen tall. The
            header hides itself while the reader scrolls down, which is the
            way through the film, so the film has the full height; on a
            scroll back up the header returns over its top edge. */}
        <div ref={pinRef} className="sticky top-0 flex h-svh flex-col motion-reduce:static motion-reduce:h-auto">
          {/* The film runs the full width of the screen, edge to edge, and
              the full height of the pin less the rule under it. Covering
              that box crops a little off the top and foot on a wide screen
              and the sides on a phone; the stairs are in the middle of
              every frame, so the crop keeps them. */}
          <div className="relative min-h-0 w-full flex-1 overflow-hidden border-y border-gold/30 bg-tan motion-reduce:aspect-video motion-reduce:flex-none">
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

          {/* how far up the stairs the reader is, across the full width */}
          <div className="w-full shrink-0 pb-3 sm:pb-4">
            <div className="h-px w-full bg-hairline">
              <div
                className="h-px origin-left bg-earth"
                style={{ transform: "scaleX(var(--p))" }}
              />
            </div>
            <div className="mx-auto mt-2.5 flex max-w-[78rem] items-baseline justify-between gap-4 px-4 sm:px-8 lg:px-10">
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
    </section>
  );
}
