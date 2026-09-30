"use client";

import { useEffect, useRef, useState } from "react";

/**
 * InitialVideoLoader
 *
 * Plays the brand introduction loading video on initial website load / browser tab reload
 * while the page data, images, and components load in the background.
 *
 * Because this component is mounted in RootLayout:
 * 1. It runs when the browser tab is loaded or reloaded.
 * 2. It does NOT re-trigger during internal page navigation (client-side routing),
 *    preserving smooth transitions between site pages.
 * 3. Once the video finishes, it gracefully cross-fades out into the loaded site
 *    and unmounts completely from the DOM.
 */
// Set to true to re-enable the initial loading video
const ENABLED = false;

export function InitialVideoLoader() {
  if (!ENABLED) return null;

  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    let fadeTimeout;
    let removeTimeout;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setFading(true);
      removeTimeout = setTimeout(() => {
        setVisible(false);
      }, 700);
    };

    if (video) {
      // Ensure all autoplay prerequisites are met across all modern mobile & desktop browsers
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;

      const handleEnded = () => finish();
      const handleTimeUpdate = () => {
        // Video duration is ~1.67s; initiate smooth fade-out near completion
        if (video.duration && video.currentTime >= video.duration - 0.08) {
          finish();
        }
      };
      const handleError = () => finish();

      video.addEventListener("ended", handleEnded, { once: true });
      video.addEventListener("timeupdate", handleTimeUpdate);
      video.addEventListener("error", handleError, { once: true });

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Autoplay fallback if browser blocks unmuted/policy
          const startPlay = () => {
            video.play().catch(() => {});
          };
          window.addEventListener("pointerdown", startPlay, { once: true });
        });
      }
    }

    // Safety fallback: ensure loader never blocks the user longer than 2.6 seconds
    const safetyTimer = setTimeout(() => {
      finish();
    }, 2600);

    // Allow user to click or press Escape/Space to dismiss early if desired
    const handleKeyDown = (e) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        finish();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(fadeTimeout);
      clearTimeout(removeTimeout);
      clearTimeout(safetyTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  if (!visible) return null;

  return (
    <aside
      id="site-initial-loader"
      aria-label="Loading Vasundhara"
      aria-live="polite"
      className={`fixed inset-0 z-[999999] flex items-center justify-center bg-[#ede4d4] select-none transition-opacity duration-700 ease-out cursor-default ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
        {/* Ambient blurred backdrop on mobile displays so portrait viewports blend seamlessly */}
        <video
          src="/landing-pages/loadingvideo.mp4"
          autoPlay
          muted
          playsInline
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover blur-2xl opacity-40 scale-110 pointer-events-none md:hidden"
        />

        {/* Foreground video: uses object-contain so all text and typography are completely visible on all mobile screens */}
        <video
          ref={videoRef}
          src="/landing-pages/loadingvideo.mp4"
          autoPlay
          muted
          playsInline
          preload="auto"
          className="relative z-10 h-full w-full object-contain pointer-events-none"
        />
      </div>
    </aside>
  );
}
