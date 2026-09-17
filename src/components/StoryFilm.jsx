"use client";

import { useEffect, useRef } from "react";

import { filmSrc } from "@/lib/filmSrc";

/* The film in the House's arch.

   What plays is the web cut, not the master: lib/filmSrc.js turns the name
   below into the 720- or 540-wide copy that scripts/build-video-derivatives
   writes. The master is 46MB and the arch is a few hundred pixels across.

   Even so, nothing is fetched until the arch is about to come on screen
   (preload="none" and no src until then), and it only plays while it is in
   view and the tab is showing. The poster is the photograph that used to
   stand in the arch, so the frame is never empty while the film loads.

   Muted and playsInline so every browser will autoplay it; the site's own
   music, from the header, is what a visitor hears. */
const SRC = "/our-story/video.mp4";

export function StoryFilm({ poster, label, className = "" }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = true;
    video.defaultMuted = true;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inView = false;

    const sync = () => {
      if (inView && !document.hidden && !reduceMotion) {
        if (!video.getAttribute("src")) video.src = filmSrc(SRC);
        video.play().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        sync();
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, []);

  return (
    <video
      ref={videoRef}
      poster={poster}
      className={className}
      loop
      muted
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}
