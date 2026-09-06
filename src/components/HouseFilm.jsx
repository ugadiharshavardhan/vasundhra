"use client";

import { useEffect, useRef } from "react";

/* The house film, which used to run full-bleed behind the masthead with the
   headline laid over it. It is a piece of atmosphere rather than a piece of
   navigation, so it belongs beside the paragraph it illustrates.

   Muted and playsInline is enough for every current browser to autoplay; the
   listener is the fallback for the ones that still refuse until a visitor has
   touched the page. */
export function HouseFilm({ className = "" }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    video.muted = true;
    video.defaultMuted = true;

    let cleanup;
    const attempt = video.play();
    if (attempt !== undefined) {
      attempt.catch(() => {
        const start = () => videoRef.current?.play().catch(() => {});
        window.addEventListener("pointerdown", start, { once: true });
        cleanup = () => window.removeEventListener("pointerdown", start);
      });
    }
    return () => cleanup?.();
  }, []);

  return (
    <video
      ref={videoRef}
      src="/Intro/vasundharaintro.mp4"
      className={className}
      autoPlay
      loop
      muted
      playsInline
      preload="metadata"
      aria-label="A short film from the Vasundhara workshop"
    />
  );
}
